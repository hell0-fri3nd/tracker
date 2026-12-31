import type { DataCounts } from '../schemas';

const KINDS_ONLY =
  'your wallets, paydays, budgets, categories, goals, debts and every transaction';

const count = (value: number, one: string, many: string): string =>
  `${value} ${value === 1 ? one : many}`;

export const describeData = (counts: DataCounts | null): string => {
  if (!counts) return KINDS_ONLY;
  const items = [
    count(counts.wallets, 'wallet', 'wallets'),
    count(counts.paydays, 'payday', 'paydays'),
    count(counts.categories, 'category', 'categories'),
    count(counts.transactions, 'transaction', 'transactions'),
  ];
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1) ?? ''}, with your budgets, goals and debts`;
};
