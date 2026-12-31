import type { DailyPlan } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { formatDay } from '@/lib/dates';
import { compareMoney, formatWholePeso } from '@/lib/money';

const listNames = (names: string[]): string => new Intl.ListFormat('en').format(names);

export const getNextPaydayText = (daysLeft: number, nextPayday: string): string => {
  if (daysLeft <= 0) return 'Today is payday';
  if (daysLeft === 1) return `Next payday is tomorrow, ${formatDay(nextPayday)}`;
  return `Next payday is in ${daysLeft} days, ${formatDay(nextPayday)}`;
};

export const getDailyText = ({ perDay, daysLeft, budgetNames }: DailyPlan): string | null => {
  if (budgetNames.length === 0) return null;
  const names = listNames(budgetNames);
  if (compareMoney(perDay, '0') <= 0) return `You have nothing left to spend on ${names}`;
  const amount = formatWholePeso(perDay);
  return daysLeft > 0
    ? `You can spend ${amount} a day on ${names} until then`
    : `You can still spend ${amount} on ${names} today`;
};
