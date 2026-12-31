import 'server-only';

import {
  listBudgets,
  listCategories,
  removeCategory,
  updateCategory,
  type UpdateCategory,
} from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import {
  listWallets,
  type Wallet,
} from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { addDays, listDates } from '@/lib/dates';
import { AppError } from '@/lib/errors';
import { createId } from '@/lib/id';
import { addMoney, compareMoney, divideMoney, formatPeso, subtractMoney } from '@/lib/money';
import { getPaydayAfter } from '@/lib/paydays';
import { getToday } from '@/lib/today';

import { ADJUSTMENT_NAME, isLog, listTransferIds } from '../lib/adjustment';
import { ledgerStore } from '../sample';
import type { AdditionRow, DeductionRow, Ledger } from '../schemas';
import type {
  BudgetUsage,
  CategoryUsage,
  Cutoff,
  CutoffSummary,
  DailyPlan,
  LastCutoff,
  WalletBalance,
} from './schemas';

const DEFAULT_CUTOFF_DAYS = 30;

const sum = (rows: { amount: string }[]): string => addMoney(...rows.map(({ amount }) => amount));

const atLeastZero = (amount: string): string => (compareMoney(amount, '0') < 0 ? '0.00' : amount);

const isMore = (a: string, b: string): boolean => compareMoney(a, b) > 0;

const listCutoffs = ({ incomes }: Ledger): Cutoff[] => {
  const sahods = incomes
    .filter(({ dayOfMonth }) => dayOfMonth !== null)
    .toSorted((a, b) => a.receivedOn.localeCompare(b.receivedOn))
    .filter(({ receivedOn }, index, rows) => rows[index + 1]?.receivedOn !== receivedOn);
  const days = [
    ...new Set(
      incomes.flatMap(({ schedule, dayOfMonth }) =>
        schedule === 'monthly' && dayOfMonth !== null ? dayOfMonth : [],
      ),
    ),
  ];

  return sahods.map(({ id, receivedOn }, index) => {
    const nextPayday =
      sahods[index + 1]?.receivedOn ??
      getPaydayAfter(receivedOn, days)?.date ??
      addDays(receivedOn, DEFAULT_CUTOFF_DAYS);
    return { incomeId: id, start: receivedOn, end: addDays(nextPayday, -1), nextPayday };
  });
};

const isIn = (cutoff: Cutoff, date: string): boolean => date >= cutoff.start && date <= cutoff.end;

const buildSummary = async (ledger: Ledger, cutoff: Cutoff): Promise<CutoffSummary> => {
  const [budgets, categories] = await Promise.all([listBudgets(), listCategories()]);
  const incomeIds = new Set(
    ledger.incomes.filter((row) => isIn(cutoff, row.receivedOn)).map(({ id }) => id),
  );

  const buildCategory = (category: (typeof categories)[number]): CategoryUsage => {
    const isOwn = (row: DeductionRow) => row.categoryId === category.id;
    const deductions = ledger.deductions.filter(isOwn);
    const additions = ledger.additions.filter(isOwn);
    const isGoal = category.kind === 'goal';
    const moved = isGoal ? additions.filter((row) => row.deductionId !== null) : deductions;
    const inCutoff = moved.filter((row) => isIn(cutoff, row.datedOn));
    const used = sum(inCutoff);
    const progress = isGoal ? subtractMoney(sum(additions), sum(deductions)) : sum(deductions);
    const remaining =
      category.totalAmount === null
        ? null
        : atLeastZero(subtractMoney(category.totalAmount, progress));
    const target =
      inCutoff.map(({ targetAmount }) => targetAmount).find((amount) => isMore(amount, '0')) ??
      category.amount ??
      '0.00';
    const missing = atLeastZero(subtractMoney(target, used));

    return {
      ...category,
      budgetName: budgets.find(({ id }) => id === category.budgetId)?.name ?? '',
      used,
      progress,
      remaining,
      missing: remaining !== null && isMore(missing, remaining) ? remaining : missing,
      extra: isMore(target, '0') ? atLeastZero(subtractMoney(used, target)) : '0.00',
      logCount: deductions.length + additions.length,
    };
  };

  const usages = categories.map(buildCategory);

  const budgetUsages = budgets.map((budget): BudgetUsage => {
    const own = usages.filter(({ budgetId }) => budgetId === budget.id);
    const ownIds = new Set(own.map(({ id }) => id));
    const isOwn = (row: DeductionRow | AdditionRow) =>
      row.budgetId === budget.id || (row.categoryId !== null && ownIds.has(row.categoryId));
    const deductions = ledger.deductions.filter(isOwn);
    const additions = ledger.additions.filter((row) => isOwn(row) && row.deductionId !== null);
    const allocations = ledger.allocations.filter(
      (row) => row.budgetId === budget.id && incomeIds.has(row.incomeId),
    );
    const allocated = sum(allocations);
    const added = sum(additions.filter((row) => isIn(cutoff, row.datedOn)));
    const spent = sum(deductions.filter((row) => isIn(cutoff, row.datedOn)));
    const used = addMoney(added, spent);
    const left = subtractMoney(allocated, used);

    return {
      id: budget.id,
      name: budget.name,
      icon: budget.icon,
      list: budget.list,
      isDaily: budget.isDaily,
      percent: allocations.find(({ incomeId }) => incomeId === cutoff.incomeId)?.percent ?? null,
      allocated,
      added,
      spent,
      used,
      left,
      isOver: compareMoney(left, '0') < 0,
      logCount: deductions.length + additions.length,
      categories: own,
    };
  });

  const dues = usages.filter(
    ({ kind, missing }) => (kind === 'bill' || kind === 'debt') && isMore(missing, '0'),
  );

  return {
    cutoff,
    budgets: budgetUsages,
    dues,
    leftToPay: addMoney(...dues.map(({ missing }) => missing)),
  };
};

const getCurrentCutoff = (ledger: Ledger): Cutoff => {
  const today = getToday();
  const cutoffs = listCutoffs(ledger);
  return (
    cutoffs.findLast(({ start }) => start <= today) ?? {
      incomeId: '',
      start: today,
      end: addDays(today, DEFAULT_CUTOFF_DAYS - 1),
      nextPayday: cutoffs[0]?.start ?? addDays(today, DEFAULT_CUTOFF_DAYS),
    }
  );
};

const getBalance = (wallet: Wallet, ledger: Ledger, today: string): string => {
  const counts = (row: { walletId: string }, date: string) =>
    row.walletId === wallet.id && date >= wallet.openedOn && date <= today;
  const incomes = ledger.incomes.filter((row) => counts(row, row.receivedOn));
  const additions = ledger.additions.filter((row) => counts(row, row.datedOn));
  const deductions = ledger.deductions.filter((row) => counts(row, row.datedOn));
  return subtractMoney(
    addMoney(wallet.openingBalance, sum(incomes), sum(additions)),
    sum(deductions),
  );
};

const findUsage = async (id: string): Promise<CategoryUsage | undefined> => {
  const { budgets } = await cutoffService.getCurrent();
  return budgets.flatMap(({ categories }) => categories).find((category) => category.id === id);
};

export const cutoffService = {
  getCurrent: async (): Promise<CutoffSummary> => {
    const ledger = await ledgerStore.read();
    return buildSummary(ledger, getCurrentCutoff(ledger));
  },

  listUsage: async (): Promise<CutoffSummary[]> => {
    const ledger = await ledgerStore.read();
    const started = listCutoffs(ledger).filter(({ start }) => start <= getToday());
    return Promise.all(started.map((cutoff) => buildSummary(ledger, cutoff)));
  },

  getDailyPlan: async (): Promise<DailyPlan> => {
    const ledger = await ledgerStore.read();
    const today = getToday();
    const { cutoff, budgets, dues } = await buildSummary(ledger, getCurrentCutoff(ledger));
    const daily = budgets.filter(({ isDaily }) => isDaily);
    const dailyIds = new Set(daily.map(({ id }) => id));
    const everydayIds = new Set(
      daily.flatMap(({ categories }) =>
        categories.filter(({ kind }) => kind === 'regular').map(({ id }) => id),
      ),
    );
    const setAside = addMoney(
      ...dues.filter(({ budgetId }) => dailyIds.has(budgetId)).map(({ missing }) => missing),
    );
    const free = subtractMoney(addMoney(...daily.map(({ left }) => left)), setAside);
    const everyday = ledger.deductions.filter(
      (row) =>
        (row.budgetId !== null && dailyIds.has(row.budgetId)) ||
        (row.categoryId !== null && everydayIds.has(row.categoryId)),
    );
    const daysLeft = listDates(today, cutoff.end).length;
    const transferIds = listTransferIds(ledger.additions);

    return {
      perDay: atLeastZero(daysLeft > 0 ? divideMoney(atLeastZero(free), daysLeft) : free),
      free,
      setAside,
      daysLeft,
      budgetNames: daily.map(({ name }) => name),
      days: listDates(cutoff.start, cutoff.end).map((date) => {
        const rows = everyday.filter(({ datedOn }) => datedOn === date);
        const hasLog = ledger.deductions.some(
          (row) => row.datedOn === date && isLog(row, transferIds),
        );
        return {
          date,
          spent: hasLog ? sum(rows) : null,
          isToday: date === today,
          isFuture: date > today,
        };
      }),
    };
  },

  getLast: async (): Promise<LastCutoff | null> => {
    const ledger = await ledgerStore.read();
    const { start } = getCurrentCutoff(ledger);
    const last = listCutoffs(ledger).findLast((cutoff) => cutoff.start < start);
    if (!last) return null;

    const { budgets } = await buildSummary(ledger, last);
    const moved = sum(ledger.additions.filter(({ incomeId }) => incomeId === last.incomeId));
    const positive = budgets.filter(({ isOver }) => !isOver).map(({ left }) => left);

    return {
      ...last,
      left: atLeastZero(subtractMoney(addMoney(...positive), moved)),
      overspent: budgets
        .filter(({ isOver }) => isOver)
        .map(({ name, left }) => ({ name, amount: subtractMoney('0', left) })),
    };
  },

  listBalances: async (): Promise<WalletBalance[]> => {
    const [wallets, ledger] = await Promise.all([listWallets(), ledgerStore.read()]);
    const today = getToday();

    return wallets.map((wallet) => ({ ...wallet, balance: getBalance(wallet, ledger, today) }));
  },

  findBudget: async (id: string): Promise<BudgetUsage | undefined> => {
    const { budgets } = await cutoffService.getCurrent();
    return budgets.find((row) => row.id === id);
  },

  correctBalance: async (wallet: Wallet, balance: string): Promise<void> => {
    const current = getBalance(wallet, await ledgerStore.read(), getToday());
    if (compareMoney(balance, current) === 0) return;

    const isRaise = compareMoney(balance, current) > 0;
    const row: DeductionRow = {
      id: createId(),
      walletId: wallet.id,
      incomeId: null,
      budgetId: null,
      categoryId: null,
      name: ADJUSTMENT_NAME,
      description: null,
      targetAmount: '0.00',
      amount: isRaise ? subtractMoney(balance, current) : subtractMoney(current, balance),
      datedOn: getToday(),
      schedule: 'once',
    };
    await ledgerStore.write((ledger) =>
      isRaise
        ? { ...ledger, additions: [...ledger.additions, { ...row, deductionId: null }] }
        : { ...ledger, deductions: [...ledger.deductions, row] },
    );
  },

  updateCategory: async (input: UpdateCategory): Promise<void> => {
    const usage = await findUsage(input.id);
    if (!usage) throw new AppError('This category no longer exists. Refresh the page.');
    if (usage.kind === 'debt' && input.totalAmount && isMore(usage.progress, input.totalAmount)) {
      const message = `Enter ${formatPeso(usage.progress)} or more. You have already paid that much`;
      throw new AppError(message, { totalAmount: message });
    }
    await updateCategory(input);
  },

  removeCategory: async ({ id }: { id: string }): Promise<void> => {
    const usage = await findUsage(id);
    if (usage && usage.logCount > 0) {
      throw new AppError(`${usage.name} has transactions, so it cannot be deleted. Rename it instead.`);
    }
    await removeCategory(id);
  },

  removeAllocations: async (budgetId: string): Promise<void> =>
    ledgerStore.write((ledger) => ({
      ...ledger,
      allocations: ledger.allocations.filter((row) => row.budgetId !== budgetId),
    })),

  reset: (): void => ledgerStore.reset(),
};
