import { compareMoney, formatPeso, percentOf } from '@/lib/money';

import type { CategoryUsage } from '../cutoffs/schemas';

export type CategoryStatus = { text: string; percent: number | null; isOver: boolean };

const isMoreThanZero = (amount: string): boolean => compareMoney(amount, '0') > 0;

export const isPaidOff = ({ kind, remaining }: CategoryUsage): boolean =>
  kind === 'debt' && remaining !== null && !isMoreThanZero(remaining);

export const isPaid = (category: CategoryUsage): boolean =>
  isPaidOff(category) ||
  (category.kind === 'bill' && category.amount !== null && !isMoreThanZero(category.missing));

export const isToPay = (category: CategoryUsage): boolean =>
  (category.kind === 'bill' || category.kind === 'debt') && !isPaid(category);

const getRegularStatus = ({ amount, used, missing, extra }: CategoryUsage): CategoryStatus => {
  if (isMoreThanZero(extra)) return { text: `${formatPeso(extra)} over`, percent: 0, isOver: true };
  if (amount !== null) {
    return {
      text: `${formatPeso(missing)} left`,
      percent: percentOf(missing, amount),
      isOver: false,
    };
  }
  const text = isMoreThanZero(used) ? `${formatPeso(used)} spent` : 'None spent';
  return { text, percent: null, isOver: false };
};

const getGoalText = ({ used, missing, remaining }: CategoryUsage): string => {
  if (remaining !== null && !isMoreThanZero(remaining)) return 'Goal reached';
  if (isMoreThanZero(missing)) return `${formatPeso(missing)} to save`;
  return isMoreThanZero(used) ? 'Saved' : 'None saved';
};

const getPayText = (category: CategoryUsage): string => {
  if (isPaidOff(category)) return 'Paid off';
  if (isMoreThanZero(category.missing)) return `${formatPeso(category.missing)} to pay`;
  if (category.remaining !== null) return `${formatPeso(category.remaining)} to pay`;
  return isMoreThanZero(category.used) ? 'Paid' : 'Not paid yet';
};

export const getCategoryStatus = (category: CategoryUsage): CategoryStatus => {
  if (category.kind === 'regular') return getRegularStatus(category);
  if (category.kind === 'goal') {
    const { progress, totalAmount } = category;
    return {
      text: getGoalText(category),
      percent: totalAmount === null ? null : percentOf(progress, totalAmount),
      isOver: false,
    };
  }
  return { text: getPayText(category), percent: null, isOver: false };
};

export const describeProgress = (category: CategoryUsage): string => {
  const { kind, amount, totalAmount, used, progress, remaining } = category;
  const verb = { regular: 'spent', bill: 'paid', debt: 'paid', goal: 'saved' }[kind];
  if (totalAmount === null) {
    return amount === null
      ? `${formatPeso(used)} ${verb} this pay period`
      : `${formatPeso(used)} ${verb} of ${formatPeso(amount)} this pay period`;
  }
  const rest =
    remaining !== null && isMoreThanZero(remaining) ? `, ${formatPeso(remaining)} left` : '';
  return `${formatPeso(progress)} ${verb} of ${formatPeso(totalAmount)}${rest}`;
};

export const describeCutoff = (category: CategoryUsage): string => {
  const { kind, totalAmount, used, missing, extra } = category;
  const verb = kind === 'goal' ? 'saved' : 'paid';
  if (kind === 'regular') return '';
  if (isMoreThanZero(extra)) return `${formatPeso(extra)} extra ${verb} this pay period`;
  if (totalAmount === null) return '';
  if (isMoreThanZero(missing)) {
    return `${formatPeso(missing)} still to ${kind === 'goal' ? 'save' : 'pay'} this pay period`;
  }
  return `${formatPeso(used)} ${verb} this pay period`;
};
