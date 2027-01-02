import 'server-only';

import {
  listChanges,
  listValues,
  openAudit,
  recordDenied,
} from '@/app/(protected)/(portal)/(finances)/audit/interface';
import { AppError } from '@/lib/errors';
import { requireUser } from '@/lib/session';
import { db } from '@/prisma/db';

import type { CreateWantItem, ItemWallet, UpdateWantItem, WantItem } from './schemas';

export type Runner = Pick<typeof db, 'orm'>;

const GONE = 'This category no longer exists. Refresh the page.';

const wants = (runner: Runner) => runner.orm.finances.Want;

const pick = (runner: Runner) =>
  wants(runner).select(
    'id',
    'incomeId',
    'walletId',
    'name',
    'description',
    'amount',
    'totalAmount',
    'isEveryPayday',
  );

const toItem = (row: {
  id: string;
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string | null;
  isEveryPayday: boolean;
}): WantItem => ({
  id: row.id,
  incomeId: row.incomeId,
  walletId: row.walletId,
  name: row.name,
  description: row.description,
  amount: row.amount,
  totalAmount: row.totalAmount,
  isEveryPayday: row.isEveryPayday,
});

export const wantService = {
  listWallets: async (): Promise<ItemWallet[]> => {
    const userId = await requireUser();
    return wants(db).where({ userId }).select('id', 'walletId').all();
  },

  list: async (incomeId: string): Promise<WantItem[]> => {
    const userId = await requireUser();
    const rows = await pick(db)
      .where({ userId, incomeId })
      .orderBy((row) => row.createdAt.asc())
      .all();
    return rows.map(toItem);
  },

  find: async (id: string): Promise<WantItem | null> => {
    const userId = await requireUser();
    const row = await pick(db).where({ userId, id }).first();
    return row ? toItem(row) : null;
  },

  create: async (input: CreateWantItem, runner: Runner = db): Promise<WantItem> => {
    const userId = await requireUser();
    const audit = await openAudit();
    const save = async (writer: Runner) => {
      const row = await pick(writer).create({ ...input, userId, createdBy: userId });
      await audit(
        {
          action: 'want.create',
          category: 'created',
          description: 'Added a wants item',
          targetType: 'wants',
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

  update: async ({ id, ...input }: UpdateWantItem): Promise<void> => {
    const userId = await requireUser();
    const audit = await openAudit();
    const isSaved = await db.transaction(async (tx) => {
      const before = await pick(tx).where({ userId, id }).first();
      if (!before) return false;
      await wants(tx).where({ userId, id }).updateFirst(input);
      await audit(
        {
          action: 'want.update',
          category: 'updated',
          description: 'Changed a wants item',
          targetType: 'wants',
          targetId: id,
          targetLabel: input.name,
          changes: listChanges(before, input),
        },
        tx,
      );
      return true;
    });
    if (isSaved) return;
    await recordDenied({ targetType: 'wants', targetId: id });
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
          action: 'want.delete',
          category: 'deleted',
          description: 'Removed a wants item',
          targetType: 'wants',
          targetId: id,
          targetLabel: row.name,
          changes: listValues(row, 'before'),
        },
        tx,
      );
      return true;
    });
    if (isRemoved) return;
    await recordDenied({ targetType: 'wants', targetId: id });
    throw new AppError(GONE);
  },

  removeAll: async (runner: Runner = db): Promise<number> => {
    const userId = await requireUser();
    return wants(runner).where({ userId }).deleteAndCount();
  },

  copy: async (fromIncomeId: string, toIncomeId: string, runner: Runner = db): Promise<void> => {
    const userId = await requireUser();
    const rows = await pick(runner).where({ userId, incomeId: fromIncomeId }).all();
    const existing = await pick(runner).where({ userId, incomeId: toIncomeId }).all();
    const taken = new Set(existing.map(({ name }) => name.toLowerCase()));
    const copies = rows
      .filter(({ name, isEveryPayday }) => isEveryPayday && !taken.has(name.toLowerCase()))
      .map(({ name, walletId, description, amount, totalAmount }) => ({
        incomeId: toIncomeId,
        walletId,
        name,
        description,
        amount,
        totalAmount,
        userId,
        createdBy: userId,
      }));
    if (copies.length === 0) return;
    const audit = await openAudit();
    const save = async (writer: Runner) => {
      const count = await wants(writer).createAndCount(copies);
      await audit(
        {
          action: 'want.copy',
          category: 'created',
          description: `Copied ${count} items to another payday`,
          targetType: 'incomes',
          targetId: toIncomeId,
        },
        writer,
      );
    };
    await (runner === db ? db.transaction(save) : save(runner));
  },
};
