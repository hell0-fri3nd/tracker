import { formatDay, formatWeekday } from '@/lib/dates';
import { getPaydayAfter } from '@/lib/paydays';

export const formatPaydayDate = (date: string): string => `${formatWeekday(date)}, ${formatDay(date)}`;

export const getNextPaydayDate = (today: string, day: number): string =>
  getPaydayAfter(today, [day])?.date ?? today;
