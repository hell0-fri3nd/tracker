import { addDays, formatDay } from '@/lib/dates';
import type { IconName } from '@/lib/icon-names';
import { addMoney, compareMoney, formatPeso } from '@/lib/money';

import type { LogEntry } from '../schemas';
import type { ExpenseOptions } from './expense-options';

const PREVIEW_LENGTH = 34;
const SHORT_PREVIEW_LENGTH = 24;

const WEEKDAY_FORMAT = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' });

export type LogDay = {
  date: string;
  label: string;
  shortDate: string;
  logs: LogEntry[];
  preview: string;
  amount: string;
  note: string;
  isSpending: boolean;
};

const sumOf = (logs: LogEntry[], kind: LogEntry['kind']): string =>
  addMoney(...logs.filter((log) => log.kind === kind).map(({ amount }) => amount));

const isMoreThanZero = (amount: string): boolean => compareMoney(amount, '0') > 0;

const describeAmount = (logs: LogEntry[]): Pick<LogDay, 'amount' | 'note' | 'isSpending'> => {
  const spent = sumOf(logs, 'expense');
  const paid = sumOf(logs, 'payment');

  if (isMoreThanZero(spent)) {
    const note = isMoreThanZero(paid) ? `+ ${formatPeso(paid)} debt paid` : '';
    return { amount: spent, note, isSpending: true };
  }
  if (isMoreThanZero(paid)) return { amount: paid, note: 'debt paid', isSpending: false };
  return { amount: sumOf(logs, 'transfer'), note: 'transferred', isSpending: false };
};

const getLabel = (date: string, today: string): string => {
  if (date === today) return 'Today';
  if (date === addDays(today, -1)) return 'Yesterday';
  return WEEKDAY_FORMAT.format(new Date(date));
};

const getPreview = (logs: LogEntry[]): string => {
  const names = [...new Set(logs.map(({ name }) => name))];
  const all = names.join(', ');
  if (all.length <= PREVIEW_LENGTH) return all;

  const fitting = names.filter(
    (_, position) => names.slice(0, position + 1).join(', ').length <= SHORT_PREVIEW_LENGTH,
  );
  const shown = fitting.length > 0 ? fitting : names.slice(0, 1);
  const hiddenCount = names.length - shown.length;
  return hiddenCount > 0 ? `${shown.join(', ')} and ${hiddenCount} more` : all;
};

export const groupLogDays = (logs: LogEntry[], today: string): LogDay[] =>
  [...Map.groupBy(logs, ({ datedOn }) => datedOn)].map(([date, dayLogs]) => ({
    date,
    label: getLabel(date, today),
    shortDate: formatDay(date),
    logs: dayLogs,
    preview: getPreview(dayLogs),
    ...describeAmount(dayLogs),
  }));

// Whole days only, so a day's total never counts part of its logs. The latest day is always kept.
export const takeRecentDays = (logs: LogEntry[], limit: number): LogEntry[] => {
  const recent: LogEntry[] = [];
  for (const dayLogs of Map.groupBy(logs, ({ datedOn }) => datedOn).values()) {
    if (recent.length > 0 && recent.length + dayLogs.length > limit) break;
    recent.push(...dayLogs);
  }
  return recent;
};

export const getLogIcon = (
  { kind, budgetId, categoryId }: LogEntry,
  { budgets, categories }: ExpenseOptions,
): IconName | null => {
  const category = categories.find(({ id }) => id === categoryId);
  if (category) return category.icon;
  if (kind === 'transfer') return null;
  return budgets.find(({ id }) => id === budgetId)?.icon ?? 'receipt';
};
