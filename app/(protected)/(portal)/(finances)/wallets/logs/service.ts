import 'server-only';

import {
  type AuditEvent,
  listChanges,
  listValues,
  openAudit,
  recordDenied,
} from '@/app/(protected)/(portal)/(finances)/audit/interface';
import {
  type BudgetKey,
  budgetKeySchema,
  type Category,
  type CategoryKind,
  getLastCutoff,
  listCategories,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { isLog, listTransferIds } from '@/lib/adjustment';
import { addDays, monthOf } from '@/lib/dates';
import { AppError } from '@/lib/errors';
import type { AdditionRow, DeductionRow } from '@/lib/ledger';
import { addMoney, compareMoney, formatPeso, subtractMoney } from '@/lib/money';
import { requireUser } from '@/lib/session';
import { getToday } from '@/lib/today';
import { db } from '@/prisma/db';

import { walletService, type Writer } from '../accounts/service';
import { toDatedOn } from '../lib/dated-on';
import {
  type CreateExpense,
  type CreateTransfer,
  type LogEntry,
  type LogQuery,
  type MoveLeftover,
  NO_BUDGET,
  type PayDebt,
  type UpdateExpense,
  type UsualItem,
} from './schemas';

export const LEFTOVER_NAME = 'Left from last pay period';

export type LogRows = { deductions: DeductionRow[]; additions: AdditionRow[] };

const USUAL_DAYS = 30;
const USUAL_COUNT = 4;
const USUAL_MIN_TIMES = 3;

const GONE_MESSAGE = 'This expense no longer exists. Refresh the page.';

type Target = Pick<DeductionRow, 'budgetId' | 'categoryId' | 'targetAmount' | 'name'>;

type TransactionRow = {
  id: string;
  walletId: string | null;
  budget: BudgetKey | null;
  budgetId: string | null;
  name: string;
  description: string | null;
  targetAmount: string;
  amount: string;
  createdAt: Date;
};

type Columns = { budget: BudgetKey | null; budgetId: string | null };

const isNegative = (amount: string): boolean => compareMoney(amount, '0') < 0;

const negate = (amount: string): string => subtractMoney('0', amount);

const loadRows = async (userId: string): Promise<TransactionRow[]> =>
  db.orm.finances.Transaction.where({ userId })
    .select(
      'id',
      'walletId',
      'budget',
      'budgetId',
      'name',
      'description',
      'targetAmount',
      'amount',
      'createdAt',
    )
    .orderBy([(row) => row.createdAt.asc(), (row) => row.id.asc()])
    .all();

const pairTransfers = (rows: TransactionRow[]): Map<string, string> => {
  const pairs = new Map<string, string>();
  for (const group of Map.groupBy(rows, ({ createdAt }) => createdAt.getTime()).values()) {
    const taken = new Set<string>();
    for (const out of group.filter(({ amount }) => isNegative(amount))) {
      const into = group.find(
        (row) =>
          !taken.has(row.id) &&
          !isNegative(row.amount) &&
          compareMoney(row.amount, negate(out.amount)) === 0,
      );
      if (!into) continue;
      taken.add(into.id);
      pairs.set(into.id, out.id);
    }
  }
  return pairs;
};

const toLedgerRow = (row: TransactionRow): DeductionRow => ({
  id: row.id,
  walletId: row.walletId ?? '',
  incomeId: null,
  budgetId: row.budgetId === null ? row.budget : null,
  categoryId: row.budgetId,
  name: row.name,
  description: row.description,
  targetAmount: row.targetAmount,
  amount: isNegative(row.amount) ? negate(row.amount) : row.amount,
  datedOn: toDatedOn(row.createdAt),
  schedule: 'once',
});

const toLogRows = (rows: TransactionRow[], openingIds: Set<string>): LogRows => {
  const used = rows.filter(({ id }) => !openingIds.has(id));
  const pairs = pairTransfers(used);
  return {
    deductions: used.filter(({ amount }) => isNegative(amount)).map(toLedgerRow),
    additions: used
      .filter(({ amount }) => !isNegative(amount))
      .map((row) => ({ ...toLedgerRow(row), deductionId: pairs.get(row.id) ?? null })),
  };
};

const readLogRows = async (): Promise<LogRows> => {
  const userId = await requireUser();
  const [rows, openingIds] = await Promise.all([loadRows(userId), walletService.listOpeningIds()]);
  return toLogRows(rows, openingIds);
};

const findTarget = async (
  budgetId: string | null,
  categoryId: string | null,
): Promise<Target> => {
  const [budgets, categories] = await Promise.all([listBudgets(), listCategories()]);
  if (categoryId !== null) {
    const category = categories.find((row) => row.id === categoryId);
    const isPaidFromBudget = category?.kind === 'debt' && budgetId !== null;
    if (!category || (budgetId !== null && category.budgetId !== budgetId && !isPaidFromBudget)) {
      throw new AppError('Choose a category', { categoryId: 'Choose a category' });
    }
    if (isPaidFromBudget && !budgets.some((row) => row.id === budgetId)) {
      throw new AppError('Choose a budget', { budgetId: 'Choose a budget' });
    }
    return {
      budgetId: isPaidFromBudget ? budgetId : null,
      categoryId,
      targetAmount: category.amount ?? '0.00',
      name: category.name,
    };
  }
  if (budgetId === null) return { budgetId, categoryId, targetAmount: '0.00', name: 'Transfer' };

  const budget = budgets.find((row) => row.id === budgetId);
  if (!budget) throw new AppError('Choose a budget', { budgetId: 'Choose a budget' });
  return { budgetId, categoryId, targetAmount: '0.00', name: budget.name };
};

const toColumns = (target: Target, categories: Category[]): Columns => {
  if (target.categoryId !== null) {
    const category = categories.find(({ id }) => id === target.categoryId);
    if (!category) throw new AppError('Choose a category', { categoryId: 'Choose a category' });
    return { budget: category.budgetId, budgetId: category.id };
  }
  const budget = budgetKeySchema.nullable().safeParse(target.budgetId);
  if (!budget.success) throw new AppError('Choose a budget', { budgetId: 'Choose a budget' });
  return { budget: budget.data, budgetId: null };
};

const assertWallets = async (fields: Record<string, string>): Promise<void> => {
  const ids = new Set((await walletService.list()).map(({ id }) => id));
  for (const [field, id] of Object.entries(fields)) {
    if (!ids.has(id)) throw new AppError('Choose a wallet', { [field]: 'Choose a wallet' });
  }
};

const assertPayment = async (
  id: string,
  input: Pick<CreateExpense, 'categoryId' | 'amount'>,
): Promise<void> => {
  const category = (await listCategories()).find((row) => row.id === input.categoryId);
  if (category?.kind !== 'debt' || category.totalAmount === null) return;

  const { deductions } = await readLogRows();
  const paid = deductions
    .filter((row) => row.categoryId === category.id && row.id !== id)
    .map(({ amount }) => amount);
  const left = subtractMoney(category.totalAmount, addMoney(...paid));
  if (compareMoney(input.amount, left) <= 0) return;

  if (compareMoney(left, '0') <= 0) {
    const paidMessage = `${category.name} is already paid in full. Choose another category`;
    throw new AppError(paidMessage, { categoryId: paidMessage });
  }

  const message = `Enter ${formatPeso(left)} or less. That is all you still owe on ${category.name}`;
  throw new AppError(message, { amount: message });
};

const KIND_BY_CATEGORY = {
  regular: 'expense',
  bill: 'expense',
  debt: 'payment',
  goal: 'expense',
} as const satisfies Record<CategoryKind, LogEntry['kind']>;

const TYPE_BY_KIND = {
  expense: 'Expense',
  payment: 'Payment',
  transfer: 'Move',
} as const satisfies Record<LogEntry['kind'], string>;

type ExpenseFields = Columns & {
  type: string;
  walletId: string;
  name: string;
  description: string | null;
  targetAmount: string;
  amount: string;
};

const buildExpense = async (
  id: string | null,
  input: Omit<CreateExpense, 'datedOn'>,
): Promise<ExpenseFields> => {
  await assertWallets({ walletId: input.walletId });
  await assertPayment(id ?? '', input);
  const [target, categories] = await Promise.all([
    findTarget(input.budgetId, input.categoryId),
    listCategories(),
  ]);
  const category = categories.find(({ id: categoryId }) => categoryId === target.categoryId);
  const kind = category ? KIND_BY_CATEGORY[category.kind] : 'expense';
  return {
    ...toColumns(target, categories),
    type: TYPE_BY_KIND[kind],
    walletId: input.walletId,
    name: input.name || target.name,
    description: input.description,
    targetAmount: target.targetAmount,
    amount: negate(input.amount),
  };
};

const insertExpense = async (
  userId: string,
  fields: ExpenseFields,
  event: Pick<AuditEvent, 'action' | 'description'>,
): Promise<void> => {
  const audit = await openAudit();
  await db.transaction(async (tx) => {
    const row = await tx.orm.finances.Transaction.select('id').create({
      userId,
      createdBy: userId,
      ...fields,
    });
    await audit(
      {
        ...event,
        category: 'created',
        targetType: 'transactions',
        targetId: row.id,
        targetLabel: fields.name,
        changes: listValues(fields, 'after'),
      },
      tx,
    );
  });
};

export type SetupMove = { fromWalletId: string; toWalletId: string; amount: string; name: string };

const saveSetupMoves = async (moves: SetupMove[], client: Writer): Promise<void> => {
  const userId = await requireUser();
  const audit = await openAudit();
  for (const move of moves) {
    const out = await client.orm.finances.Transaction.select('id').create({
      userId,
      createdBy: userId,
      type: TYPE_BY_KIND.transfer,
      walletId: move.fromWalletId,
      budget: null,
      budgetId: null,
      name: move.name,
      description: null,
      amount: negate(move.amount),
    });
    await client.orm.finances.Transaction.select('id').create({
      userId,
      createdBy: userId,
      type: TYPE_BY_KIND.transfer,
      walletId: move.toWalletId,
      budget: null,
      budgetId: null,
      name: move.name,
      description: null,
      amount: move.amount,
    });
    await audit(
      {
        action: 'transaction.transfer',
        description: 'Moved a budget share to its wallet during setup',
        category: 'created',
        targetType: 'transactions',
        targetId: out.id,
        targetLabel: move.name,
      },
      client,
    );
  }
};

const saveTransfer = async (
  userId: string,
  input: Pick<CreateTransfer, 'fromWalletId' | 'toWalletId' | 'amount'> & {
    description: string | null;
  },
  target: Target,
  event: Pick<AuditEvent, 'action' | 'description'>,
): Promise<void> => {
  const categories = target.categoryId === null ? [] : await listCategories();
  const columns = toColumns(target, categories);
  const audit = await openAudit();
  await db.transaction(async (tx) => {
    const out = await tx.orm.finances.Transaction.select('id').create({
      userId,
      createdBy: userId,
      type: TYPE_BY_KIND.transfer,
      walletId: input.fromWalletId,
      budget: null,
      budgetId: null,
      name: target.name,
      description: input.description,
      amount: negate(input.amount),
    });
    await tx.orm.finances.Transaction.select('id').create({
      userId,
      createdBy: userId,
      type: TYPE_BY_KIND.transfer,
      walletId: input.toWalletId,
      ...columns,
      name: target.name,
      description: input.description,
      targetAmount: target.targetAmount,
      amount: input.amount,
    });
    await audit(
      {
        ...event,
        category: 'created',
        targetType: 'transactions',
        targetId: out.id,
        targetLabel: target.name,
        changes: listValues(
          {
            fromWalletId: input.fromWalletId,
            toWalletId: input.toWalletId,
            budget: columns.budget,
            budgetId: columns.budgetId,
            amount: input.amount,
            description: input.description,
          },
          'after',
        ),
      },
      tx,
    );
  });
};

const findRecentWalletId = async (): Promise<string> => {
  const [logs, wallets] = await Promise.all([logService.list(), walletService.list()]);
  const walletId = logs.find(({ kind }) => kind !== 'transfer')?.walletId ?? wallets[0]?.id;
  if (!walletId) throw new AppError('Add a wallet first, then pay this debt.');
  return walletId;
};

const isInBudget = (log: LogEntry, budget?: string): boolean => {
  if (!budget) return true;
  if (budget === NO_BUDGET) return log.budgetId === null;
  return log.budgetId === budget;
};

const isInCategories = (log: LogEntry, categoryIds?: string[]): boolean =>
  !categoryIds || (log.categoryId !== null && categoryIds.includes(log.categoryId));

const isInWallet = (log: LogEntry, wallet?: string): boolean =>
  !wallet || log.walletId === wallet || log.toWalletId === wallet;

const findExpense = async (userId: string, id: string): Promise<DeductionRow> => {
  const { deductions, additions } = toLogRows(
    await loadRows(userId),
    await walletService.listOpeningIds(),
  );
  const row = deductions.find((old) => old.id === id);
  const isTransfer = additions.some(({ deductionId }) => deductionId === id);
  if (!row || isTransfer) {
    await recordDenied({ targetType: 'transactions', targetId: id });
    throw new AppError(GONE_MESSAGE);
  }
  return row;
};

export const logService = {
  saveSetupMoves,


  readRows: readLogRows,

  list: async (filters: LogQuery = {}): Promise<LogEntry[]> => {
    const [ledger, budgets, categories, wallets] = await Promise.all([
      readLogRows(),
      listBudgets(),
      listCategories(),
      walletService.list(),
    ]);
    const additions = new Map(ledger.additions.map((row) => [row.deductionId, row]));
    const search = filters.q?.toLowerCase() ?? '';
    const transferIds = listTransferIds(ledger.additions);

    return ledger.deductions
      .filter((row) => isLog(row, transferIds))
      .map((row): LogEntry => {
        const addition = additions.get(row.id);
        const category = categories.find(({ id }) => id === (addition ?? row).categoryId);
        const budgetId = (addition ?? row).budgetId ?? category?.budgetId ?? null;
        const spentKind = category ? KIND_BY_CATEGORY[category.kind] : 'expense';
        const walletOf = (id?: string) => wallets.find((wallet) => wallet.id === id);

        return {
          id: row.id,
          kind: addition ? 'transfer' : spentKind,
          name: row.name,
          description: row.description,
          amount: row.amount,
          datedOn: row.datedOn,
          walletId: row.walletId,
          walletName: walletOf(row.walletId)?.name ?? 'Wallet',
          walletIcon: walletOf(row.walletId)?.icon ?? 'wallet',
          toWalletId: addition?.walletId ?? null,
          toWalletName: walletOf(addition?.walletId)?.name ?? null,
          budgetId,
          budgetName: budgets.find(({ id }) => id === budgetId)?.name ?? null,
          categoryId: category?.id ?? null,
          categoryName: category?.name ?? null,
        };
      })
      .filter(
        (log) =>
          (!filters.month || monthOf(log.datedOn) === filters.month) &&
          isInBudget(log, filters.budget) &&
          isInWallet(log, filters.wallet) &&
          isInCategories(log, filters.categoryIds) &&
          [
            log.name,
            log.categoryName,
            log.budgetName,
            log.walletName,
            log.toWalletName,
            log.description,
          ].some((text) => text?.toLowerCase().includes(search)),
      )
      .reverse()
      .toSorted((a, b) => b.datedOn.localeCompare(a.datedOn));
  },

  listMonths: async (): Promise<string[]> => {
    const { deductions, additions } = await readLogRows();
    const transferIds = listTransferIds(additions);
    const months = deductions
      .filter((row) => isLog(row, transferIds))
      .map(({ datedOn }) => monthOf(datedOn));
    return [...new Set([monthOf(getToday()), ...months])].toSorted().reverse();
  },

  listUsual: async (): Promise<UsualItem[]> => {
    const [logs, categories] = await Promise.all([logService.list(), listCategories()]);
    const since = addDays(getToday(), -USUAL_DAYS);
    const billIds = new Set(categories.filter(({ kind }) => kind === 'bill').map(({ id }) => id));
    const recent = logs.filter(
      ({ kind, datedOn, categoryId }) =>
        kind === 'expense' && datedOn >= since && !(categoryId && billIds.has(categoryId)),
    );
    const counts = Map.groupBy(recent, ({ name, categoryId }) => `${categoryId} ${name}`);

    return [...counts.values()]
      .filter((logs) => logs.length >= USUAL_MIN_TIMES)
      .toSorted((a, b) => b.length - a.length)
      .slice(0, USUAL_COUNT)
      .map(([{ id, name, amount, budgetId, categoryId, walletId }]) => ({
        id,
        name,
        amount,
        budgetId,
        categoryId,
        walletId,
      }));
  },

  create: async (input: CreateExpense): Promise<void> => {
    const userId = await requireUser();
    await insertExpense(userId, await buildExpense(null, input), {
      action: 'transaction.create',
      description: 'Recorded an expense',
    });
  },

  update: async ({ id, ...input }: UpdateExpense): Promise<void> => {
    const userId = await requireUser();
    await findExpense(userId, id);
    const fields = await buildExpense(id, input);
    const audit = await openAudit();
    const isSaved = await db.transaction(async (tx) => {
      const before = await tx.orm.finances.Transaction.where({ userId, id })
        .select(
          'type',
          'walletId',
          'budget',
          'budgetId',
          'name',
          'description',
          'targetAmount',
          'amount',
        )
        .first();
      if (!before) return false;
      await tx.orm.finances.Transaction.where({ userId, id }).select('id').updateFirst(fields);
      await audit(
        {
          action: 'transaction.update',
          category: 'updated',
          description: 'Changed an expense',
          targetType: 'transactions',
          targetId: id,
          targetLabel: fields.name,
          changes: listChanges(before, fields),
        },
        tx,
      );
      return true;
    });
    if (!isSaved) throw new AppError(GONE_MESSAGE);
  },

  remove: async ({ id }: { id: string }): Promise<void> => {
    const userId = await requireUser();
    const { deductions, additions } = toLogRows(
      await loadRows(userId),
      await walletService.listOpeningIds(),
    );
    const row = deductions.find((old) => old.id === id);
    if (!row || !isLog(row, listTransferIds(additions))) {
      await recordDenied({ targetType: 'transactions', targetId: id });
      throw new AppError(GONE_MESSAGE);
    }
    const ids = [
      id,
      ...additions.filter(({ deductionId }) => deductionId === id).map((addition) => addition.id),
    ];
    const audit = await openAudit();
    await db.transaction(async (tx) => {
      await tx.orm.finances.Transaction.where({ userId })
        .where((transaction) => transaction.id.in(ids))
        .deleteAll();
      await audit(
        {
          action: 'transaction.delete',
          category: 'deleted',
          description: ids.length > 1 ? 'Removed a transfer' : 'Removed an expense',
          targetType: 'transactions',
          targetId: id,
          targetLabel: row.name,
          changes: listValues(
            {
              walletId: row.walletId,
              budgetId: row.budgetId,
              categoryId: row.categoryId,
              name: row.name,
              description: row.description,
              amount: row.amount,
              datedOn: row.datedOn,
            },
            'before',
          ),
        },
        tx,
      );
    });
  },

  payDebt: async ({ walletId, budgetId, ...input }: PayDebt): Promise<void> => {
    const userId = await requireUser();
    const budget = budgetKeySchema.safeParse(budgetId);
    if (!budget.success) {
      const message = 'Choose the budget the money comes from.';
      throw new AppError(message, { budgetId: message });
    }
    const fromWalletId = walletId ?? (await findRecentWalletId());
    await insertExpense(
      userId,
      await buildExpense(null, {
        ...input,
        budgetId: budget.data,
        name: '',
        description: null,
        walletId: fromWalletId,
      }),
      { action: 'transaction.pay_debt', description: 'Paid a debt' },
    );
  },

  transfer: async (input: CreateTransfer): Promise<void> => {
    const userId = await requireUser();
    await assertWallets({ fromWalletId: input.fromWalletId, toWalletId: input.toWalletId });
    await saveTransfer(userId, input, await findTarget(input.budgetId, input.categoryId), {
      action: 'transaction.transfer',
      description: 'Moved money between wallets',
    });
  },

  moveLeftover: async ({ incomeId, ...input }: MoveLeftover): Promise<void> => {
    const userId = await requireUser();
    const last = await getLastCutoff();
    if (!last || last.incomeId !== incomeId || compareMoney(last.left, '0') <= 0) {
      throw new AppError('Nothing is left from last pay period. Refresh the page.');
    }
    if (compareMoney(input.amount, last.left) > 0) {
      const message = `Only ${formatPeso(last.left)} is left from last pay period`;
      throw new AppError(message, { amount: message });
    }
    await assertWallets({ fromWalletId: input.fromWalletId, toWalletId: input.toWalletId });
    await saveTransfer(
      userId,
      { ...input, description: null },
      { budgetId: null, categoryId: null, targetAmount: '0.00', name: LEFTOVER_NAME },
      { action: 'transaction.move_leftover', description: 'Moved money left from last pay period' },
    );
  },
};
