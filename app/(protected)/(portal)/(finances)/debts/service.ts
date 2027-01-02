import 'server-only';

import {
  listChanges,
  listValues,
  openAudit,
  recordDenied,
} from '@/app/(protected)/(portal)/(finances)/audit/interface';
import { getCurrentCutoff } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { payDebt } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { AppError } from '@/lib/errors';
import { compareMoney, formatPeso } from '@/lib/money';
import { requireUser } from '@/lib/session';
import { db } from '@/prisma/db';

import type { CreateDebtItem, DebtItem, ItemWallet, PayDebt, UpdateDebtItem } from './schemas';

export type Runner = Pick<typeof db, 'orm'>;

const GONE = 'This debt no longer exists. Refresh the page.';

const debts = (runner: Runner) => runner.orm.finances.Debt;

const pick = (runner: Runner) =>
  debts(runner).select(
    'id',
    'incomeId',
    'walletId',
    'name',
    'description',
    'amount',
    'totalAmount',
  );

const toItem = (row: {
  id: string;
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string;
}): DebtItem => ({
  id: row.id,
  incomeId: row.incomeId,
  walletId: row.walletId,
  name: row.name,
  description: row.description,
  amount: row.amount,
  totalAmount: row.totalAmount,
});

const findOwn = async (userId: string, id: string): Promise<DebtItem | null> => {
  const row = await pick(db).where({ userId, id }).first();
  return row ? toItem(row) : null;
};

export const debtService = {
  listWallets: async (): Promise<ItemWallet[]> => {
    const userId = await requireUser();
    return debts(db).where({ userId }).select('id', 'walletId').all();
  },

  list: async (): Promise<DebtItem[]> => {
    const userId = await requireUser();
    const rows = await pick(db)
      .where({ userId })
      .orderBy((row) => row.createdAt.asc())
      .all();
    return rows.map(toItem);
  },

  find: async (id: string): Promise<DebtItem | null> => findOwn(await requireUser(), id),

  create: async (input: CreateDebtItem, runner: Runner = db): Promise<DebtItem> => {
    const userId = await requireUser();
    const audit = await openAudit();
    const save = async (writer: Runner) => {
      const row = await pick(writer).create({ ...input, userId, createdBy: userId });
      await audit(
        {
          action: 'debt.create',
          category: 'created',
          description: 'Added a debt',
          targetType: 'debts',
          targetId: row.id,
          targetLabel: row.name,
          changes: listValues(row, 'after'),
        },
        writer,
      );
      return toItem(row);
    };
    return runner === db ? db.transaction(save) : save(runner);
  },

  update: async ({ id, ...input }: UpdateDebtItem): Promise<void> => {
    const userId = await requireUser();
    const audit = await openAudit();
    const isSaved = await db.transaction(async (tx) => {
      const before = await pick(tx).where({ userId, id }).first();
      if (!before) return false;
      await debts(tx).where({ userId, id }).updateFirst(input);
      await audit(
        {
          action: 'debt.update',
          category: 'updated',
          description: 'Changed a debt',
          targetType: 'debts',
          targetId: id,
          targetLabel: input.name,
          changes: listChanges(before, input),
        },
        tx,
      );
      return true;
    });
    if (isSaved) return;
    await recordDenied({ targetType: 'debts', targetId: id });
    throw new AppError(GONE);
  },

  remove: async (id: string): Promise<void> => {
    const userId = await requireUser();
    const audit = await openAudit();
    const isRemoved = await db.transaction(async (tx) => {
      const row = await pick(tx).where({ userId, id }).deleteFirst();
      if (!row) return false;
      await audit(
        {
          action: 'debt.delete',
          category: 'deleted',
          description: 'Removed a debt',
          targetType: 'debts',
          targetId: id,
          targetLabel: row.name,
          changes: listValues(row, 'before'),
        },
        tx,
      );
      return true;
    });
    if (isRemoved) return;
    await recordDenied({ targetType: 'debts', targetId: id });
    throw new AppError(GONE);
  },

  removeAll: async (runner: Runner = db): Promise<number> => {
    const userId = await requireUser();
    return debts(runner).where({ userId }).deleteAndCount();
  },

  pay: async ({ categoryId, budgetId, amount }: PayDebt): Promise<void> => {
    const userId = await requireUser();
    const [debt, budgets, { budgets: usages }] = await Promise.all([
      findOwn(userId, categoryId),
      listBudgets(),
      getCurrentCutoff(),
    ]);
    if (!debt) {
      await recordDenied({ targetType: 'debts', targetId: categoryId });
      throw new AppError(GONE);
    }

    if (!budgets.some((row) => row.id === budgetId)) {
      const message = 'Choose the budget the money comes from.';
      throw new AppError(message, { budgetId: message });
    }

    const usage = usages.flatMap((row) => row.categories).find((row) => row.id === debt.id);
    const left = usage?.remaining ?? debt.totalAmount;
    if (compareMoney(amount, left) > 0) {
      const message = `Enter ${formatPeso(left)} or less`;
      throw new AppError(message, { amount: message });
    }

    await payDebt({ categoryId: debt.id, budgetId, amount });
  },
};
