import type { CategoryUsage } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { formatPeso } from '@/lib/money';

const countWords = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

export const getDuesText = (dues: CategoryUsage[], leftToPay: string): string => {
  const bills = dues.filter(({ kind }) => kind !== 'debt').length;
  const debts = dues.length - bills;
  const parts = [
    ...(bills > 0 ? [countWords(bills, 'bill', 'bills')] : []),
    ...(debts > 0 ? [countWords(debts, 'debt', 'debts')] : []),
  ];
  return `${formatPeso(leftToPay)} left to pay on ${parts.join(' and ')}`;
};
