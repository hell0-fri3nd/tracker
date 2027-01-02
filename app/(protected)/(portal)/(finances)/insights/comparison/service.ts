import 'server-only';

import { listLogs, type LogEntry } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { addMonths, dayOfMonthOf, formatShortMonth, lastDayOf, monthOf } from '@/lib/dates';
import { addMoney, compareMoney } from '@/lib/money';
import { requireUser } from '@/lib/session';
import { getToday } from '@/lib/today';

import type { Spending, SpendingRow, WeekTotal } from './schemas';

const LONGEST_MONTH = 31;
const WEEK_DAYS = 7;
const NO_BUDGET = { id: 'none', name: 'No budget' };

type Part = { id: string; name: string };

const sum = (logs: LogEntry[]): string => addMoney(...logs.map(({ amount }) => amount));

const sumUpTo = (logs: LogEntry[], day: number): string =>
  sum(logs.filter(({ datedOn }) => dayOfMonthOf(datedOn) <= day));

const sumDays = (logs: LogEntry[], from: number, to: number): string =>
  sum(
    logs.filter(({ datedOn }) => dayOfMonthOf(datedOn) >= from && dayOfMonthOf(datedOn) <= to),
  );

// Weeks of the month by day number: 1–7, 8–14, 15–21, 22–28, then 29 to the end.
const listWeeks = (lastDay: number): { from: number; to: number }[] =>
  Array.from({ length: Math.ceil(lastDay / WEEK_DAYS) }, (_, index) => ({
    from: index * WEEK_DAYS + 1,
    to: Math.min((index + 1) * WEEK_DAYS, lastDay),
  }));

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
    const toDay = dayOfMonthOf(to);
    const lastDayNumber = dayOfMonthOf(lastDay);
    const lastPreviousDayNumber = dayOfMonthOf(lastPreviousDay);
    const isThisMonth = month === monthOf(today);
    const weeks = listWeeks(lastDayNumber);
    const toComparedDay = (day: number) => (day === lastDayNumber ? LONGEST_MONTH : day);
    const shortMonth = formatShortMonth(month);

    const createWeeks = (now: LogEntry[], before: LogEntry[]): WeekTotal[] =>
      weeks.map(({ from, to: end }) => ({
        label: `${shortMonth} ${from} to ${end}`,
        days: `${from}–${end}`,
        isCurrent: isThisMonth && toDay >= from && toDay <= end,
        total: toDay >= from ? sumDays(now, from, Math.min(end, toDay)) : null,
        compare:
          hasPrevious && from <= lastPreviousDayNumber
            ? sumDays(before, from, toComparedDay(end))
            : null,
      }));

    const createRow = (part: Part, now: LogEntry[], before: LogEntry[]): SpendingRow => ({
      ...part,
      amount: sum(now),
      previous: sumUpTo(before, toComparedDay(toDay)),
      weeks: createWeeks(now, before),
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
