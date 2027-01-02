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
  createNamedCategory,
  getLastCutoff,
  listCategories,
  listItemWallets,
  type NamedCategory,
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
  type AddMoney,
  type CreateExpense,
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

const toLedgerRow = (row: TransactionRow, itemWallets: Map<string, string>): DeductionRow => ({
  id: row.id,
  walletId: row.budgetId === null ? null : (itemWallets.get(row.budgetId) ?? null),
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

const toLogRows = (rows: TransactionRow[], itemWallets: Map<string, string>): LogRows => {
  const pairs = pairTransfers(rows);
  return {
    deductions: rows
      .filter(({ amount }) => isNegative(amount))
      .map((row) => toLedgerRow(row, itemWallets)),
    additions: rows
      .filter(({ amount }) => !isNegative(amount))
      .map((row) => ({
        ...toLedgerRow(row, itemWallets),
        deductionId: pairs.get(row.id) ?? null,
      })),
  };
};

const loadLogRows = async (userId: string): Promise<LogRows> => {
  const [rows, itemWallets] = await Promise.all([loadRows(userId), listItemWallets()]);
  return toLogRows(rows, itemWallets);
};

const readLogRows = async (): Promise<LogRows> => loadLogRows(await requireUser());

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
  name: string;
  description: string | null;
  targetAmount: string;
  amount: string;
};

const buildExpense = async (
  id: string | null,
  input: Omit<CreateExpense, 'datedOn'>,
): Promise<ExpenseFields> => {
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
    name: input.name || target.name,
    description: input.description,
    targetAmount: target.targetAmount,
    amount: negate(input.amount),
  };
};

const NEW_DEBT_MESSAGE = 'Choose a debt from the list. Add a new debt on the Debts page.';

const isSameName = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

type Resolved<T> = { input: T; newCategory: NamedCategory | null };

const resolveCategory = async <T extends CreateExpense>(input: T): Promise<Resolved<T>> => {
  const name = input.categoryName;
  if (!name) return { input, newCategory: null };

  const categories = await listCategories();
  const picked = categories.find(({ id }) => id === input.categoryId);
  if (picked && isSameName(picked.name, name)) return { input, newCategory: null };

  const match = categories.find(
    (row) => row.budgetId === input.budgetId && isSameName(row.name, name),
  );
  if (match) return { input: { ...input, categoryId: match.id }, newCategory: null };
  if (input.budgetId === 'debts') {
    throw new AppError(NEW_DEBT_MESSAGE, { categoryName: NEW_DEBT_MESSAGE });
  }
  return { input: { ...input, categoryId: null }, newCategory: { budgetId: input.budgetId, name } };
};

const linkNewCategory = async (
  fields: ExpenseFields,
  category: NamedCategory | null,
  tx: Writer,
): Promise<ExpenseFields> => {
  if (!category) return fields;
  const id = await createNamedCategory(category, tx);
  return { ...fields, budget: budgetKeySchema.parse(category.budgetId), budgetId: id };
};

const insertExpense = async (
  userId: string,
  draft: ExpenseFields,
  event: Pick<AuditEvent, 'action' | 'description'>,
  newCategory: NamedCategory | null = null,
): Promise<void> => {
  const audit = await openAudit();
  await db.transaction(async (tx) => {
    const fields = await linkNewCategory(draft, newCategory, tx);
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

const saveMove = async (
  userId: string,
  input: Pick<AddMoney, 'amount' | 'description'>,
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

const isInBudget = (log: LogEntry, budget?: string): boolean => {
  if (!budget) return true;
  if (budget === NO_BUDGET) return log.budgetId === null;
  return log.budgetId === budget;
};

const isInCategories = (log: LogEntry, categoryIds?: string[]): boolean =>
  !categoryIds || (log.categoryId !== null && categoryIds.includes(log.categoryId));

const isInWallet = (log: LogEntry, wallet?: string): boolean => !wallet || log.walletId === wallet;

const findExpense = async (userId: string, id: string): Promise<DeductionRow> => {
  const { deductions, additions } = await loadLogRows(userId);
  const row = deductions.find((old) => old.id === id);
  const isTransfer = additions.some(({ deductionId }) => deductionId === id);
  if (!row || isTransfer) {
    await recordDenied({ targetType: 'transactions', targetId: id });
    throw new AppError(GONE_MESSAGE);
  }
  return row;
};

export const logService = {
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
        const walletId = (addition ?? row).walletId;
        const wallet = wallets.find(({ id }) => id === walletId);

        return {
          id: row.id,
          kind: addition ? 'transfer' : spentKind,
          name: row.name,
          description: row.description,
          amount: row.amount,
          datedOn: row.datedOn,
          walletId: wallet?.id ?? null,
          walletName: wallet?.name ?? null,
          walletIcon: wallet?.icon ?? null,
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
      .map(([{ id, name, amount, budgetId, categoryId }]) => ({
        id,
        name,
        amount,
        budgetId,
        categoryId,
      }));
  },

  create: async (expense: CreateExpense): Promise<void> => {
    const userId = await requireUser();
    const { input, newCategory } = await resolveCategory(expense);
    await insertExpense(
      userId,
      await buildExpense(null, input),
      { action: 'transaction.create', description: 'Recorded an expense' },
      newCategory,
    );
  },

  update: async ({ id, ...expense }: UpdateExpense): Promise<void> => {
    const userId = await requireUser();
    await findExpense(userId, id);
    const { input, newCategory } = await resolveCategory(expense);
    const draft = await buildExpense(id, input);
    const audit = await openAudit();
    const isSaved = await db.transaction(async (tx) => {
      const before = await tx.orm.finances.Transaction.where({ userId, id })
        .select(
          'type',
          'budget',
          'budgetId',
          'name',
          'description',
          'targetAmount',
          'amount',
        )
        .first();
      if (!before) return false;
      const fields = await linkNewCategory(draft, newCategory, tx);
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
    const { deductions, additions } = await loadLogRows(userId);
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
          description: ids.length > 1 ? 'Removed a move' : 'Removed an expense',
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

  payDebt: async ({ budgetId, ...input }: PayDebt): Promise<void> => {
    const userId = await requireUser();
    const budget = budgetKeySchema.safeParse(budgetId);
    if (!budget.success) {
      const message = 'Choose the budget the money comes from.';
      throw new AppError(message, { budgetId: message });
    }
    await insertExpense(
      userId,
      await buildExpense(null, {
        ...input,
        budgetId: budget.data,
        name: '',
        description: null,
      }),
      { action: 'transaction.pay_debt', description: 'Paid a debt' },
    );
  },

  addMoney: async (input: AddMoney): Promise<void> => {
    const userId = await requireUser();
    await saveMove(userId, input, await findTarget(input.budgetId, input.categoryId), {
      action: 'transaction.add_money',
      description: 'Added money to an item',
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
    await saveMove(
      userId,
      { amount: input.amount, description: null },
      { budgetId: null, categoryId: null, targetAmount: '0.00', name: LEFTOVER_NAME },
      { action: 'transaction.move_leftover', description: 'Moved money left from last pay period' },
    );
  },
};
