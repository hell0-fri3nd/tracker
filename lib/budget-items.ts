import {
  getDebtStatus,
  getGoalStatus,
  getSpendStatus,
  isGoalReached,
  isMoreThanZero,
  type ItemUsage,
} from './item-status';
import { addMoney, compareMoney, formatPeso } from './money';

export type ItemView = {
  amountText: string;
  isOver?: boolean;
  isDone?: boolean;
  percent?: number | null;
  badge?: string;
  detail?: string;
};

type SetItem = ItemUsage & { name: string };

export const getOverSetTotal = (items: SetItem[], allocated: string): string | null => {
  const setTotal = addMoney(
    ...items
      .filter(({ remaining }) => remaining === null || isMoreThanZero(remaining))
      .map(({ amount }) => amount ?? '0'),
  );
  const isOver = isMoreThanZero(allocated) && compareMoney(setTotal, allocated) > 0;
  return isOver ? setTotal : null;
};

export const listNames = (names: string[]): string => new Intl.ListFormat('en').format(names);

export const toSpendView = (item: ItemUsage): ItemView => {
  const { text, percent, isOver } = getSpendStatus(item);
  return { amountText: text, percent, isOver };
};

export const toBillView = (item: ItemUsage): ItemView => ({
  amountText: `${formatPeso(item.missing)} to pay`,
  badge: 'Bill',
});

export const toGoalView = (item: ItemUsage): ItemView => {
  const { text, percent } = getGoalStatus(item);
  return { amountText: text, percent, isDone: isGoalReached(item) };
};

export const toGiveView = (item: ItemUsage): ItemView => {
  if (item.amount === null) {
    return { amountText: `${formatPeso(item.used)} given this pay period` };
  }
  if (isMoreThanZero(item.missing)) return { amountText: `${formatPeso(item.missing)} to give` };
  return { amountText: `Given ${formatPeso(item.used)}`, isDone: true };
};

export const toDebtView = (item: ItemUsage, setText: string | null): ItemView => {
  const { text, percent } = getDebtStatus(item);
  return { amountText: text, percent, detail: setText ?? undefined };
};

export const byReachedLast = (a: ItemUsage, b: ItemUsage): number =>
  Number(isGoalReached(a)) - Number(isGoalReached(b));
