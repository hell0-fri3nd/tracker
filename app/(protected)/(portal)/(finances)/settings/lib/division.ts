import type { Budget } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import { compareMoney, formatPeso, percentOf } from '@/lib/money';

export type DivisionPart = {
  id: string;
  name: string;
  icon: Budget['icon'];
  share: number;
  label: string;
};

export type Division = {
  parts: DivisionPart[];
  rest: number;
  over: number;
};

const EXACT_SHARE_DECIMALS = 10;

const roundShare = (share: number): number => Math.round(share * 100) / 100;

const getShare = ({ percent, amount }: Budget, takeHome: string): number => {
  if (percent !== null) return percent;
  return percentOf(amount ?? '0', takeHome, EXACT_SHARE_DECIMALS);
};

export const buildDivision = (budgets: Budget[], takeHome: string): Division => {
  const parts = budgets.map((budget) => ({
    id: budget.id,
    name: budget.name,
    icon: budget.icon,
    share: getShare(budget, takeHome),
    label: budget.percent === null ? formatPeso(budget.amount ?? '0') : `${budget.percent}%`,
  }));
  const total = roundShare(parts.reduce((sum, { share }) => sum + share, 0));
  const isKnown = compareMoney(takeHome, '0') > 0 || budgets.every(({ percent }) => percent !== null);

  return {
    parts,
    rest: isKnown ? roundShare(Math.max(0, 100 - total)) : 0,
    over: isKnown ? roundShare(Math.max(0, total - 100)) : 0,
  };
};
