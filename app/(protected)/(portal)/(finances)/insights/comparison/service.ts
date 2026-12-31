import 'server-only';

import { listLogs, type LogEntry } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import {
  addMonths,
  dayOfMonthOf,
  firstDayOf,
  formatDay,
  lastDayOf,
  listDates,
  monthOf,
} from '@/lib/dates';
import { addMoney, compareMoney } from '@/lib/money';
import { requireUser } from '@/lib/session';
import { getToday } from '@/lib/today';

import type { PlotPoint, Spending, SpendingRow } from './schemas';

const LONGEST_MONTH = 31;
const NO_BUDGET = { id: 'none', name: 'No budget' };

type Part = { id: string; name: string };

const sum = (logs: LogEntry[]): string => addMoney(...logs.map(({ amount }) => amount));

const sumUpTo = (logs: LogEntry[], day: number): string =>
  sum(logs.filter(({ datedOn }) => dayOfMonthOf(datedOn) <= day));

const createCategoryGetter = (logs: LogEntry[]) => {
  const divided = new Set(logs.flatMap((log) => (log.categoryId ? (log.budgetId ?? []) : [])));

  return ({ categoryId, categoryName, budgetId, budgetName }: LogEntry): Part => {
    const rest = budgetName ?? NO_BUDGET.name;
    return {
      id: categoryId ?? budgetId ?? NO_BUDGET.id,
      name: categoryName ?? (divided.has(budgetId ?? '') ? `Other ${rest}` : rest),
    };
  };
};

const getBudget = ({ budgetId, budgetName }: LogEntry): Part => ({
  id: budgetId ?? NO_BUDGET.id,
  name: budgetName ?? NO_BUDGET.name,
});

export const comparisonService = {
  getSpending: async (month: string): Promise<Spending> => {
    await requireUser();
    const today = getToday();
    const expenses = (await listLogs()).filter(({ kind }) => kind === 'expense');
    const previousMonth = addMonths(month, -1);
    const lastDay = lastDayOf(month);
    const to = month === monthOf(today) ? today : lastDay;
    const current = expenses.filter(({ datedOn }) => monthOf(datedOn) === month && datedOn <= to);
    const lastPreviousDay = lastDayOf(previousMonth);
    const previousTo =
      to === lastDay || dayOfMonthOf(to) > dayOfMonthOf(lastPreviousDay)
        ? lastPreviousDay
        : `${previousMonth}${to.slice(-3)}`;
    const previous = expenses.filter(({ datedOn }) => monthOf(datedOn) === previousMonth);
    const hasPrevious = previous.length > 0;
    const dates = listDates(firstDayOf(month), lastDay);
    const toComparedDay = (date: string) => (date === lastDay ? LONGEST_MONTH : dayOfMonthOf(date));

    const createRow = (part: Part, now: LogEntry[], before: LogEntry[]): SpendingRow => ({
      ...part,
      amount: sum(now),
      previous: sumUpTo(before, toComparedDay(to)),
      points: dates.map(
        (date): PlotPoint => ({
          x: dayOfMonthOf(date) - 1,
          label: formatDay(date),
          total: date <= to ? sumUpTo(now, dayOfMonthOf(date)) : null,
          compare: hasPrevious ? sumUpTo(before, toComparedDay(date)) : null,
        }),
      ),
    });

    const listRows = (getPart: (log: LogEntry) => Part): SpendingRow[] => {
      const parts = new Map(
        [...current, ...previous].map((log) => [getPart(log).id, getPart(log)]),
      );
      return [...parts.values()]
        .map((part) =>
          createRow(
            part,
            current.filter((log) => getPart(log).id === part.id),
            previous.filter((log) => getPart(log).id === part.id),
          ),
        )
        .filter(
          ({ amount, previous: before }) =>
            compareMoney(amount, '0') > 0 || compareMoney(before, '0') > 0,
        )
        .toSorted(
          (a, b) => compareMoney(b.amount, a.amount) || compareMoney(b.previous, a.previous),
        );
    };

    return {
      month,
      previousMonth,
      to,
      previousTo,
      isWhole: to === lastDay,
      hasPrevious,
      all: createRow({ id: 'all', name: 'All spending' }, current, previous),
      categories: listRows(createCategoryGetter(expenses)),
      budgets: listRows(getBudget),
    };
  },
};
