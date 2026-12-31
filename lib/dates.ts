import { z } from 'zod';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const DAYS_PER_ERA = 146_097;
const EPOCH_OFFSET = 719_468;

const pad = (value: number, length = 2): string => String(value).padStart(length, '0');

const splitDate = (date: string): { year: number; month: number; day: number } => {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return { year, month, day };
};

const toDayNumber = (date: string): number => {
  const { year, month, day } = splitDate(date);
  const shiftedYear = month <= 2 ? year - 1 : year;
  const era = Math.floor(shiftedYear / 400);
  const yearOfEra = shiftedYear - era * 400;
  const dayOfYear = Math.floor((153 * (month > 2 ? month - 3 : month + 9) + 2) / 5) + day - 1;
  const dayOfEra =
    yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear;

  return era * DAYS_PER_ERA + dayOfEra - EPOCH_OFFSET;
};

const fromDayNumber = (dayNumber: number): string => {
  const shifted = dayNumber + EPOCH_OFFSET;
  const era = Math.floor(shifted / DAYS_PER_ERA);
  const dayOfEra = shifted - era * DAYS_PER_ERA;
  const yearOfEra = Math.floor(
    (dayOfEra -
      Math.floor(dayOfEra / 1460) +
      Math.floor(dayOfEra / 36_524) -
      Math.floor(dayOfEra / 146_096)) /
      365,
  );
  const dayOfYear =
    dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
  const shiftedMonth = Math.floor((5 * dayOfYear + 2) / 153);
  const day = dayOfYear - Math.floor((153 * shiftedMonth + 2) / 5) + 1;
  const month = shiftedMonth < 10 ? shiftedMonth + 3 : shiftedMonth - 9;
  const year = yearOfEra + era * 400 + (month <= 2 ? 1 : 0);

  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
};

export const monthOf = (date: string): string => date.slice(0, 7);

export const daysBetween = (a: string, b: string): number => toDayNumber(b) - toDayNumber(a);

export const addDays = (date: string, days: number): string =>
  fromDayNumber(toDayNumber(date) + days);

export const addMonths = (month: string, months: number): string => {
  const { year, month: monthNumber } = splitDate(month);
  const total = year * 12 + monthNumber - 1 + months;
  return `${pad(Math.floor(total / 12), 4)}-${pad((total % 12) + 1)}`;
};

export const monthsBetween = (a: string, b: string): number => {
  const start = splitDate(a);
  const end = splitDate(b);
  return (end.year - start.year) * 12 + end.month - start.month;
};

export const firstDayOf = (month: string): string => `${month}-01`;

export const lastDayOf = (month: string): string => addDays(firstDayOf(addMonths(month, 1)), -1);

export const weekdayOf = (date: string): number => (((toDayNumber(date) + 4) % 7) + 7) % 7;

export const listDates = (from: string, to: string): string[] =>
  Array.from({ length: Math.max(0, daysBetween(from, to) + 1) }, (_, index) =>
    addDays(from, index),
  );

export const formatShortMonth = (month: string): string =>
  MONTH_NAMES[splitDate(month).month - 1].slice(0, 3);

export const formatMonth = (month: string): string => {
  const { year, month: monthNumber } = splitDate(month);
  return `${MONTH_NAMES[monthNumber - 1]} ${year}`;
};

export const formatDay = (date: string): string =>
  `${formatShortMonth(date)} ${splitDate(date).day}`;

export const formatLongDay = (date: string): string =>
  `${WEEKDAY_NAMES[weekdayOf(date)]}, ${formatDay(date)}, ${splitDate(date).year}`;

export const dateSchema = z.iso.date('Enter a valid date');

export const monthSchema = z
  .string('Choose a month')
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Choose a month');

export const formatWeekday = (date: string): string => WEEKDAY_NAMES[weekdayOf(date)];

export const isoWeekdayOf = (date: string): number => weekdayOf(date) || 7;

export const dayOfMonthOf = (date: string): number => splitDate(date).day;
