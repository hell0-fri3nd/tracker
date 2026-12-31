import { formatDay, formatMonth } from '@/lib/dates';
import { compareMoney, formatPeso, subtractMoney } from '@/lib/money';

import type { Spending, SpendingRow } from '../schemas';

export type SpendingView = {
  spending: Spending;
  shown: SpendingRow;
  against: SpendingRow | undefined;
  isAll: boolean;
};

export type SpendingAnswer = { amount: string; words: string; detail: string; cause?: string };

export const getMonthName = (month: string): string => formatMonth(month).split(' ')[0] ?? '';

const getAbsolute = (amount: string): string =>
  compareMoney(amount, '0') < 0 ? subtractMoney('0', amount) : amount;

export const getChangeText = ({ amount, previous }: SpendingRow): string | null => {
  const change = subtractMoney(amount, previous);
  const direction = compareMoney(change, '0');
  if (direction === 0) return null;
  return `${formatPeso(getAbsolute(change))} ${direction > 0 ? 'more' : 'less'}`;
};

const getMainCause = ({ all, categories }: Spending): string | undefined => {
  const direction = compareMoney(all.amount, all.previous);
  if (direction === 0 || categories.length < 2) return undefined;
  const [cause] = categories.toSorted((a, b) => {
    const changes = compareMoney(
      subtractMoney(b.amount, b.previous),
      subtractMoney(a.amount, a.previous),
    );
    return direction > 0 ? changes : -changes;
  });
  return cause ? `${cause.name} went ${direction > 0 ? 'up' : 'down'} the most.` : undefined;
};

const getPeriod = ({ to }: Spending): string => `by ${formatDay(to)}`;

const getSpent = ({ spending, shown, isAll }: SpendingView): string =>
  `${formatPeso(shown.amount)} spent${isAll ? '' : ` on ${shown.name}`} ${getPeriod(spending)}`;

const describeAgainstRow = (
  { spending, shown }: SpendingView,
  against: SpendingRow,
): SpendingAnswer => {
  const change = subtractMoney(shown.amount, against.amount);
  const direction = compareMoney(change, '0');
  const detail = `${formatPeso(shown.amount)} on ${shown.name}, ${formatPeso(against.amount)} on ${against.name}, ${getPeriod(spending)}.`;
  if (direction === 0) {
    return { amount: 'The same', words: `on ${shown.name} and ${against.name}`, detail };
  }
  return {
    amount: formatPeso(getAbsolute(change)),
    words: `${direction > 0 ? 'more' : 'less'} on ${shown.name} than on ${against.name}`,
    detail,
  };
};

export const describeSpending = (view: SpendingView): SpendingAnswer => {
  const { spending, shown, against, isAll } = view;
  if (against) return describeAgainstRow(view, against);

  const month = getMonthName(spending.month);
  const previousMonth = getMonthName(spending.previousMonth);
  const on = isAll ? '' : ` on ${shown.name}`;

  if (!spending.hasPrevious) {
    return {
      amount: formatPeso(shown.amount),
      words: `spent${on} in ${month}`,
      detail: `There are no expenses in ${previousMonth} to compare with.`,
    };
  }

  const change = subtractMoney(shown.amount, shown.previous);
  const direction = compareMoney(change, '0');
  const before = spending.isWhole ? `in ${previousMonth}` : `by ${formatDay(spending.previousTo)}`;
  const detail = `${getSpent(view)}.`;
  const cause = isAll ? getMainCause(spending) : undefined;

  if (direction === 0) {
    return { amount: 'The same', words: `${on} as ${before}`.trim(), detail };
  }
  return {
    amount: formatPeso(getAbsolute(change)),
    words: `${direction > 0 ? 'more' : 'less'}${on} than ${before}`,
    detail,
    cause,
  };
};
