import { dayOfMonthOf, firstDayOf, formatDay, formatMonth } from '@/lib/dates';
import { compareMoney, formatPeso, subtractMoney } from '@/lib/money';

import type { Spending, SpendingRow } from '../schemas';

export type SpendingView = {
  spending: Spending;
  shown: SpendingRow;
  against: SpendingRow | undefined;
  isAll: boolean;
};

export type SpendingAnswer = {
  amount: string;
  words: string;
  line: { text: string; isMore: boolean } | null;
};

export const getMonthName = (month: string): string => formatMonth(month).split(' ')[0] ?? '';

const getAbsolute = (amount: string): string =>
  compareMoney(amount, '0') < 0 ? subtractMoney('0', amount) : amount;

export const getChangeText = ({ amount, previous }: SpendingRow): SpendingAnswer['line'] => {
  const change = subtractMoney(amount, previous);
  const direction = compareMoney(change, '0');
  if (direction === 0) return null;
  return {
    text: `${direction > 0 ? 'up' : 'down'} ${formatPeso(getAbsolute(change))}`,
    isMore: direction > 0,
  };
};

const getPeriod = ({ month, to, isWhole }: Spending): string =>
  isWhole
    ? `in ${getMonthName(month)}`
    : `${formatDay(firstDayOf(month))} to ${dayOfMonthOf(to)}`;

const describeAgainst = (shown: SpendingRow, against: SpendingRow): SpendingAnswer['line'] => {
  const change = subtractMoney(shown.amount, against.amount);
  const direction = compareMoney(change, '0');
  const both = `${shown.name} ${formatPeso(shown.amount)} against ${against.name} ${formatPeso(against.amount)}`;
  if (direction === 0) return { text: `${both}, the same`, isMore: false };
  return {
    text: `${both}, ${formatPeso(getAbsolute(change))} ${direction > 0 ? 'more' : 'less'}`,
    isMore: false,
  };
};

const describeChange = (spending: Spending, shown: SpendingRow): SpendingAnswer['line'] => {
  const previousMonth = getMonthName(spending.previousMonth);
  const before = spending.isWhole ? previousMonth : `the same days in ${previousMonth}`;
  const change = subtractMoney(shown.amount, shown.previous);
  const direction = compareMoney(change, '0');
  if (direction === 0) return { text: `The same as ${before}`, isMore: false };
  return {
    text: `${formatPeso(getAbsolute(change))} ${direction > 0 ? 'more' : 'less'} than ${before}`,
    isMore: direction > 0,
  };
};

export const describeSpending = ({ spending, shown, against, isAll }: SpendingView): SpendingAnswer => {
  const on = isAll ? '' : ` on ${shown.name}`;
  const answer = { amount: formatPeso(shown.amount), words: `spent${on} ${getPeriod(spending)}` };

  if (against) return { ...answer, line: describeAgainst(shown, against) };
  if (!spending.hasPrevious) return { ...answer, line: null };
  return { ...answer, line: describeChange(spending, shown) };
};
