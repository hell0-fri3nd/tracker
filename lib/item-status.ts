import { compareMoney, formatPeso, percentOf } from './money';

export type ItemKind = 'regular' | 'bill' | 'debt' | 'goal';

export type ItemUsage = {
  kind: ItemKind;
  amount: string | null;
  totalAmount: string | null;
  used: string;
  progress: string;
  remaining: string | null;
  missing: string;
  extra: string;
};

export type ItemStatus = { text: string; percent: number | null; isOver: boolean };

export const isMoreThanZero = (amount: string): boolean => compareMoney(amount, '0') > 0;

export const isPaidOff = ({ kind, remaining }: ItemUsage): boolean =>
  kind === 'debt' && remaining !== null && !isMoreThanZero(remaining);

export const isPaid = (item: ItemUsage): boolean =>
  isPaidOff(item) || (item.kind === 'bill' && item.amount !== null && !isMoreThanZero(item.missing));

export const isToPay = (item: ItemUsage): boolean =>
  (item.kind === 'bill' || item.kind === 'debt') && !isPaid(item);

export const isGoalReached = ({ kind, remaining }: ItemUsage): boolean =>
  kind === 'goal' && remaining !== null && !isMoreThanZero(remaining);

export const getSpendStatus = ({ amount, used, missing, extra }: ItemUsage): ItemStatus => {
  if (isMoreThanZero(extra)) return { text: `${formatPeso(extra)} over`, percent: 100, isOver: true };
  if (amount !== null) {
    return { text: `${formatPeso(missing)} left`, percent: percentOf(missing, amount), isOver: false };
  }
  const text = isMoreThanZero(used) ? `${formatPeso(used)} spent` : 'Nothing spent yet';
  return { text, percent: null, isOver: false };
};

export const getGoalStatus = (item: ItemUsage): ItemStatus => {
  const { progress, totalAmount, used } = item;
  if (totalAmount === null) {
    const text = isMoreThanZero(used)
      ? `${formatPeso(used)} saved this pay period`
      : 'Nothing saved this pay period';
    return { text, percent: null, isOver: false };
  }
  if (isGoalReached(item)) return { text: 'Goal reached', percent: 100, isOver: false };
  return {
    text: `${formatPeso(progress)} of ${formatPeso(totalAmount)}`,
    percent: percentOf(progress, totalAmount),
    isOver: false,
  };
};

export const getDebtStatus = ({ progress, totalAmount, remaining }: ItemUsage): ItemStatus => {
  if (totalAmount === null || remaining === null) {
    return { text: `${formatPeso(progress)} paid`, percent: null, isOver: false };
  }
  return {
    text: `${formatPeso(remaining)} left of ${formatPeso(totalAmount)}`,
    percent: percentOf(progress, totalAmount),
    isOver: false,
  };
};

const VERBS = { regular: 'spent', bill: 'paid', debt: 'paid', goal: 'saved' } as const satisfies Record<
  ItemKind,
  string
>;

export const describeProgress = (item: ItemUsage): string => {
  const { kind, amount, totalAmount, used, progress, remaining } = item;
  const verb = VERBS[kind];
  if (totalAmount === null) {
    return amount === null
      ? `${formatPeso(used)} ${verb} this pay period`
      : `${formatPeso(used)} ${verb} of ${formatPeso(amount)} this pay period`;
  }
  const rest = remaining !== null && isMoreThanZero(remaining) ? `, ${formatPeso(remaining)} left` : '';
  return `${formatPeso(progress)} ${verb} of ${formatPeso(totalAmount)}${rest}`;
};

export const describePayPeriod = (item: ItemUsage): string => {
  const { kind, totalAmount, used, missing, extra } = item;
  const verb = kind === 'goal' ? 'saved' : 'paid';
  if (kind === 'regular') return '';
  if (isMoreThanZero(extra)) return `${formatPeso(extra)} extra ${verb} this pay period`;
  if (totalAmount === null) return '';
  if (isMoreThanZero(missing)) {
    return `${formatPeso(missing)} still to ${kind === 'goal' ? 'save' : 'pay'} this pay period`;
  }
  return `${formatPeso(used)} ${verb} this pay period`;
};

export const describeOver = (item: ItemUsage): string =>
  item.kind === 'regular' && isMoreThanZero(item.extra) ? `${formatPeso(item.extra)} over` : '';
