import { formatDay, formatWeekday } from '@/lib/dates';

export const formatPaydayLabel = (date: string): string => `${formatWeekday(date)}, ${formatDay(date)}`;
