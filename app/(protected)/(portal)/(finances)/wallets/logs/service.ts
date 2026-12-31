import 'server-only';

import {
  type CategoryKind,
  getLastCutoff,
  listCategories,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { isLog, listTransferIds } from '@/lib/adjustment';
import { addDays, monthOf } from '@/lib/dates';
import { AppError } from '@/lib/errors';
import { createId } from '@/lib/id';
import type { AdditionRow, DeductionRow } from '@/lib/ledger';
import { addMoney, compareMoney, formatPeso, subtractMoney } from '@/lib/money';
import { ledgerStore } from '@/lib/sample-ledger';
import { getToday } from '@/lib/today';

import { walletService } from '../accounts/service';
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

const USUAL_DAYS = 30;
const USUAL_COUNT = 4;
const USUAL_MIN_TIMES = 3;

type Target = Pick<DeductionRow, 'budgetId' | 'categoryId' | 'targetAmount' | 'name'>;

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

const assertWallets = async (fields: Record<string, string>): Promise<void> => {
  const ids = new Set((await walletService.list()).map(({ id }) => id));
  for (const [field, id] of Object.entries(fields)) {
    if (!ids.has(id)) throw new AppError('Choose a wallet', { [field]: 'Choose a wallet' });
  }
};

const buildTransfer = (
  {
    fromWalletId,
    toWalletId,
    amount,
    datedOn,
    description = null,
  }: Omit<CreateTransfer, 'budgetId' | 'categoryId' | 'description'> & {
    description?: string | null;
  },
  target: Target,
  extras: Partial<Pick<AdditionRow, 'incomeId' | 'schedule'>> = {},
): { deduction: DeductionRow; addition: AdditionRow } => {
  const shared = {
    name: target.name,
    description,
    amount,
    datedOn,
    incomeId: null,
    schedule: 'once',
  } as const;
  const deduction: DeductionRow = {
    ...shared,
    id: createId(),
    walletId: fromWalletId,
    budgetId: null,
    categoryId: null,
    targetAmount: '0.00',
  };
  return {
    deduction,
    addition: {
      ...shared,
      ...target,
      ...extras,
      id: createId(),
      walletId: toWalletId,
      deductionId: deduction.id,
    },
  };
};

const saveTransfer = async (rows: {
  deduction: DeductionRow;
  addition: AdditionRow;
}): Promise<void> =>
  ledgerStore.write((ledger) => ({
    ...ledger,
    deductions: [...ledger.deductions, rows.deduction],
    additions: [...ledger.additions, rows.addition],
  }));

const assertPayment = async (
  id: string,
  input: Pick<CreateExpense, 'categoryId' | 'amount'>,
): Promise<void> => {
  const category = (await listCategories()).find((row) => row.id === input.categoryId);
  if (category?.kind !== 'debt' || category.totalAmount === null) return;

  const { deductions } = await ledgerStore.read();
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

const buildExpense = async (id: string, input: CreateExpense): Promise<DeductionRow> => {
  await assertWallets({ walletId: input.walletId });
  await assertPayment(id, input);
  const target = await findTarget(input.budgetId, input.categoryId);
  return { ...input, ...target, name: input.name || target.name, id, incomeId: null, schedule: 'once' };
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

export const logService = {
  list: async (filters: LogQuery = {}): Promise<LogEntry[]> => {
    const [ledger, budgets, categories, wallets] = await Promise.all([
      ledgerStore.read(),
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
          ].some(
            (text) => text?.toLowerCase().includes(search),
          ),
      )
      .reverse()
      .toSorted((a, b) => b.datedOn.localeCompare(a.datedOn));
  },

  listMonths: async (): Promise<string[]> => {
    const { deductions, additions } = await ledgerStore.read();
    const transferIds = listTransferIds(additions);
    const months = deductions
      .filter((row) => isLog(row, transferIds))
      .map(({ datedOn }) => monthOf(datedOn));
    return [...new Set([monthOf(getToday()), ...months])].toSorted().reverse();
  },

  listUsual: async (): Promise<UsualItem[]> => {
    const since = addDays(getToday(), -USUAL_DAYS);
    const [logs, categories] = await Promise.all([logService.list(), listCategories()]);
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
    const row = await buildExpense(createId(), input);
    await ledgerStore.write((ledger) => ({ ...ledger, deductions: [...ledger.deductions, row] }));
  },

  update: async ({ id, ...input }: UpdateExpense): Promise<void> => {
    const { deductions, additions } = await ledgerStore.read();
    const isExpense =
      deductions.some((old) => old.id === id && old.incomeId === null) &&
      !additions.some(({ deductionId }) => deductionId === id);
    if (!isExpense) throw new AppError('This expense no longer exists. Refresh the page.');

    const row = await buildExpense(id, input);
    await ledgerStore.write((ledger) => ({
      ...ledger,
      deductions: ledger.deductions.map((old) => (old.id === id ? row : old)),
    }));
  },

  remove: async ({ id }: { id: string }): Promise<void> => {
    const { deductions, additions } = await ledgerStore.read();
    const row = deductions.find((old) => old.id === id);
    if (!row || !isLog(row, listTransferIds(additions))) {
      throw new AppError('This expense no longer exists. Refresh the page.');
    }
    await ledgerStore.write((ledger) => ({
      ...ledger,
      deductions: ledger.deductions.filter((old) => old.id !== id),
      additions: ledger.additions.filter((old) => old.deductionId !== id),
    }));
  },

  payDebt: async ({ walletId, ...input }: PayDebt): Promise<void> => {
    const fromWalletId = walletId ?? (await findRecentWalletId());
    const row = await buildExpense(createId(), {
      ...input,
      name: '',
      description: null,
      datedOn: getToday(),
      walletId: fromWalletId,
    });
    await ledgerStore.write((ledger) => ({ ...ledger, deductions: [...ledger.deductions, row] }));
  },

  transfer: async (input: CreateTransfer): Promise<void> => {
    await assertWallets({ fromWalletId: input.fromWalletId, toWalletId: input.toWalletId });
    await saveTransfer(buildTransfer(input, await findTarget(input.budgetId, input.categoryId)));
  },

  moveLeftover: async ({ incomeId, isEveryPayday, ...input }: MoveLeftover): Promise<void> => {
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
      buildTransfer(
        { ...input, datedOn: getToday() },
        { budgetId: null, categoryId: null, targetAmount: '0.00', name: 'Left from last pay period' },
        { incomeId, schedule: isEveryPayday ? 'monthly' : 'once' },
      ),
    );
  },
};
