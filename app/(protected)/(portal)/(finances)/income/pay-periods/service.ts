import 'server-only';

import { cache } from 'react';

import {
  LEFTOVER_NAME,
  readLogRows,
} from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { isLog, listTransferIds } from '@/lib/adjustment';
import { addDays, listDates } from '@/lib/dates';
import { AppError } from '@/lib/errors';
import type { AdditionRow, DeductionRow, Ledger } from '@/lib/ledger';
import { addMoney, compareMoney, divideMoney, formatPeso, subtractMoney } from '@/lib/money';
import { getPaydayAfter, getScheduledDate } from '@/lib/paydays';
import { getToday } from '@/lib/today';

import type { UpdateCategory } from '../categories/schemas';
import { categoryService } from '../categories/service';
import { incomeService } from '../incomes/service';
import type {
  BudgetUsage,
  CategoryUsage,
  Cutoff,
  CutoffSummary,
  DailyPlan,
  LastCutoff,
} from './schemas';

const DEFAULT_CUTOFF_DAYS = 30;

const readLedger = cache(async (): Promise<Ledger> => {
  const [paydays, logs] = await Promise.all([incomeService.readLedger(), readLogRows()]);
  return {
    incomes: paydays.incomes,
    allocations: paydays.allocations,
    deductions: [...paydays.taxes, ...logs.deductions],
    additions: logs.additions,
  };
});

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
      getPaydayAfter(getScheduledDate(receivedOn, days) ?? receivedOn, days)?.date ??
      addDays(receivedOn, DEFAULT_CUTOFF_DAYS);
    return { incomeId: id, start: receivedOn, end: addDays(nextPayday, -1), nextPayday };
  });
};

const isIn = (cutoff: Cutoff, date: string): boolean => date >= cutoff.start && date <= cutoff.end;

const buildSummary = async (ledger: Ledger, cutoff: Cutoff): Promise<CutoffSummary> => {
  const [budgets, categories] = await Promise.all([listBudgets(), categoryService.list()]);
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
      left: isGoal ? progress : subtractMoney(target, used),
      logCount: deductions.length + additions.length,
    };
  };

  const usages = categories.map(buildCategory);

  const budgetUsages = budgets.map((budget): BudgetUsage => {
    const own = usages.filter(({ budgetId }) => budgetId === budget.id);
    const ownIds = new Set(own.map(({ id }) => id));
    const isOwn = (row: DeductionRow | AdditionRow) =>
      row.budgetId === null
        ? row.categoryId !== null && ownIds.has(row.categoryId)
        : row.budgetId === budget.id;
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


const findUsage = async (id: string): Promise<CategoryUsage | undefined> => {
  const { budgets } = await cutoffService.getCurrent();
  return budgets.flatMap(({ categories }) => categories).find((category) => category.id === id);
};

export const cutoffService = {
  getCurrent: async (): Promise<CutoffSummary> => {
    const ledger = await readLedger();
    return buildSummary(ledger, getCurrentCutoff(ledger));
  },

  listUsage: async (): Promise<CutoffSummary[]> => {
    const ledger = await readLedger();
    const started = listCutoffs(ledger).filter(({ start }) => start <= getToday());
    return Promise.all(started.map((cutoff) => buildSummary(ledger, cutoff)));
  },

  getDailyPlan: async (): Promise<DailyPlan> => {
    const ledger = await readLedger();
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
        row.budgetId === null
          ? row.categoryId !== null && everydayIds.has(row.categoryId)
          : dailyIds.has(row.budgetId),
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
    const ledger = await readLedger();
    const { start } = getCurrentCutoff(ledger);
    const last = listCutoffs(ledger).findLast((cutoff) => cutoff.start < start);
    if (!last) return null;

    const { budgets } = await buildSummary(ledger, last);
    const moved = sum(
      ledger.additions.filter(
        ({ name, datedOn, deductionId }) =>
          name === LEFTOVER_NAME && deductionId !== null && datedOn >= start,
      ),
    );
    const positive = budgets.filter(({ isOver }) => !isOver).map(({ left }) => left);

    return {
      ...last,
      left: atLeastZero(subtractMoney(addMoney(...positive), moved)),
      overspent: budgets
        .filter(({ isOver }) => isOver)
        .map(({ name, left }) => ({ name, amount: subtractMoney('0', left) })),
    };
  },


  updateCategory: async (input: UpdateCategory): Promise<void> => {
    const usage = await findUsage(input.id);
    if (!usage) throw new AppError('This category no longer exists. Refresh the page.');
    if (usage.kind === 'debt' && input.totalAmount && isMore(usage.progress, input.totalAmount)) {
      const message = `Enter ${formatPeso(usage.progress)} or more. You have already paid that much`;
      throw new AppError(message, { totalAmount: message });
    }
    await categoryService.update(input);
  },

  removeCategory: async ({ id }: { id: string }): Promise<void> => {
    const usage = await findUsage(id);
    if (usage && usage.logCount > 0) {
      throw new AppError(`${usage.name} has transactions, so it cannot be deleted. Rename it instead.`);
    }
    await categoryService.remove(id);
  },
};
