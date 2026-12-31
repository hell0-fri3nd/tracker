import { addMonths, lastDayOf, monthOf } from './dates';

const clampToMonth = (month: string, day: number): string => {
  const lastDay = lastDayOf(month);
  const date = `${month}-${String(day).padStart(2, '0')}`;
  return date > lastDay ? lastDay : date;
};

export const listPaydaysAround = (date: string, days: number[]): { date: string; day: number }[] =>
  [-1, 0, 1, 2]
    .flatMap((offset) => {
      const month = addMonths(monthOf(date), offset);
      return days.map((day) => ({ date: clampToMonth(month, day), day }));
    })
    .toSorted((a, b) => a.date.localeCompare(b.date));

export const getPaydayAfter = (date: string, days: number[]): { date: string; day: number } | null =>
  listPaydaysAround(date, days).find((payday) => payday.date > date) ?? null;

export const getPaydayOnOrBefore = (
  date: string,
  days: number[],
): { date: string; day: number } | null =>
  listPaydaysAround(date, days).findLast((payday) => payday.date <= date) ?? null;

const SHORTEST_MONTH_DAYS = 28;

export const canShareDate = (a: number, b: number): boolean =>
  a === b || (a >= SHORTEST_MONTH_DAYS && b >= SHORTEST_MONTH_DAYS);

export const formatOrdinal = (day: number): string => {
  if (day % 100 >= 11 && day % 100 <= 13) return `${day}th`;
  return `${day}${{ 1: 'st', 2: 'nd', 3: 'rd' }[day % 10] ?? 'th'}`;
};
