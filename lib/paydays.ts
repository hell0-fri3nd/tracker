import { addDays, addMonths, daysBetween, lastDayOf, monthOf } from './dates';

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

// The payday a received date belongs to: the nearest scheduled date. A salary that
// came a few days early or late, such as the 9th for the 10th, is still that payday,
// and the next one is counted from its scheduled date, not from when it came.
export const getScheduledDate = (date: string, days: number[]): string | null =>
  listPaydaysAround(date, days).reduce<{ date: string; gap: number } | null>((best, payday) => {
    const gap = Math.abs(daysBetween(date, payday.date));
    return !best || gap < best.gap ? { date: payday.date, gap } : best;
  }, null)?.date ?? null;

const MAX_SHIFT_DAYS = 31;

// The first and last dates that still belong to the payday scheduled on `scheduled`
export const getScheduleWindow = (
  scheduled: string,
  days: number[],
): { first: string; last: string } => {
  const belongs = (date: string) => getScheduledDate(date, days) === scheduled;
  let first = scheduled;
  let last = scheduled;
  for (let step = 1; step <= MAX_SHIFT_DAYS && belongs(addDays(scheduled, -step)); step += 1) {
    first = addDays(scheduled, -step);
  }
  for (let step = 1; step <= MAX_SHIFT_DAYS && belongs(addDays(scheduled, step)); step += 1) {
    last = addDays(scheduled, step);
  }
  return { first, last };
};

export const formatOrdinal = (day: number): string => {
  if (day % 100 >= 11 && day % 100 <= 13) return `${day}th`;
  return `${day}${{ 1: 'st', 2: 'nd', 3: 'rd' }[day % 10] ?? 'th'}`;
};
