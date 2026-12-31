import { formatDay } from '@/lib/dates';
import { compareMoney, formatPeso, percentOf, subtractMoney } from '@/lib/money';

import type { BudgetUsage } from '../cutoffs/schemas';

export type BudgetHeadline = {
  amount: string;
  shortText: string;
  rowText: string;
  longText: string;
  percent: number;
  isOver: boolean;
};

export const getBudgetHeadline = (
  { list, allocated, used, left, isOver }: BudgetUsage,
  end: string,
): BudgetHeadline => {
  const day = formatDay(end);

  if (isOver) {
    const amount = formatPeso(subtractMoney('0', left));
    return {
      amount,
      shortText: 'over',
      rowText: `${amount} over`,
      longText: 'over budget',
      percent: 0,
      isOver,
    };
  }
  if (list !== 'additions') {
    return {
      amount: formatPeso(left),
      shortText: 'left',
      rowText: `${formatPeso(left)} left`,
      longText: `left until ${day}`,
      percent: percentOf(left, allocated),
      isOver,
    };
  }

  const isSaved = compareMoney(left, '0') <= 0;
  return {
    amount: formatPeso(isSaved ? used : left),
    shortText: isSaved ? 'saved' : 'to save',
    rowText: isSaved ? 'Saved' : `${formatPeso(left)} to save`,
    longText: isSaved ? 'saved this pay period' : `to save by ${day}`,
    percent: percentOf(used, allocated),
    isOver,
  };
};
