import 'server-only';

import { getCurrentCutoff } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { listLogs, type LogEntry } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { addDays, daysBetween, formatDay, listDates } from '@/lib/dates';
import {
  addMoney,
  compareMoney,
  divideMoney,
  multiplyPercent,
  subtractMoney,
} from '@/lib/money';
import { requireUser } from '@/lib/session';
import { getToday } from '@/lib/today';

import type { Forecast, ForecastPoint } from './schemas';

const MINIMUM_DAYS = 7;
const LONGEST_HISTORY_DAYS = 30;

const sum = (logs: LogEntry[]): string => addMoney(...logs.map(({ amount }) => amount));

export const forecastService = {
  get: async (): Promise<Forecast> => {
    await requireUser();
    const today = getToday();
    const [{ cutoff, budgets, leftToPay }, logs] = await Promise.all([
      getCurrentCutoff(),
      listLogs(),
    ]);
    const billIds = new Set(
      budgets.flatMap(({ categories }) =>
        categories.filter(({ kind }) => kind === 'bill' || kind === 'debt').map(({ id }) => id),
      ),
    );
    const expenses = logs.filter(
      ({ kind, budgetId, datedOn }) => kind === 'expense' && budgetId !== null && datedOn <= today,
    );
    const everyday = expenses.filter(({ categoryId }) => !billIds.has(categoryId ?? ''));
    const firstDay = everyday.reduce(
      (first, { datedOn }) => (datedOn < first ? datedOn : first),
      today,
    );
    const daysUsed = Math.min(LONGEST_HISTORY_DAYS, daysBetween(firstDay, today) + 1);

    if (everyday.length === 0 || daysUsed < MINIMUM_DAYS) {
      return { status: 'too-little', minimumDays: MINIMUM_DAYS };
    }

    const windowStart = addDays(today, 1 - daysUsed);
    const perDay = divideMoney(
      sum(everyday.filter(({ datedOn }) => datedOn >= windowStart)),
      daysUsed,
    );
    const end = addDays(cutoff.nextPayday, -1);
    const daysLeft = Math.max(0, daysBetween(today, end));
    const periodExpenses = expenses.filter(({ datedOn }) => datedOn >= cutoff.start);
    const spent = sum(periodExpenses);
    const future = addMoney(leftToPay, multiplyPercent(perDay, daysLeft * 100));
    const expected = addMoney(spent, future);
    const budget = addMoney(
      ...budgets.filter(({ list }) => list === 'deductions').map(({ allocated }) => allocated),
    );
    const over = subtractMoney(expected, budget);
    const room = subtractMoney(subtractMoney(budget, spent), leftToPay);
    const canKeep = daysLeft > 0 && compareMoney(room, '0') > 0;
    const spentBy = (date: string): number =>
      Number(sum(periodExpenses.filter(({ datedOn }) => datedOn <= date)));
    const projectTo = (date: string): number =>
      Number(spent) + (Number(future) * daysBetween(today, date)) / daysLeft;

    const points = listDates(cutoff.start, end).map(
      (date, x): ForecastPoint => ({
        x,
        label: formatDay(date),
        actual: date <= today ? spentBy(date) : null,
        projected: date >= today && daysLeft > 0 ? projectTo(date) : null,
      }),
    );

    return {
      status: 'ready',
      start: cutoff.start,
      end,
      today,
      expected,
      budget,
      over: compareMoney(over, '0') > 0 ? over : null,
      spent,
      billsDue: leftToPay,
      perDay,
      daysLeft,
      daysUsed,
      keepTo: canKeep ? divideMoney(room, daysLeft) : null,
      points,
    };
  },
};
