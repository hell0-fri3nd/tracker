import { addMoney, compareMoney, percentOf, subtractMoney } from '@/lib/money';

import type { CutoffSummary, LastCutoff } from '../cutoffs/schemas';
import type { PaydayRow, PayPeriod } from '../incomes/lib/payday-row';
import type { Payday } from '../incomes/schemas';

type PaydayGroupsInput = {
  paydays: Payday[];
  usages: CutoffSummary[];
  currentId: string;
  last: LastCutoff | null;
};

type PaydayGroups = {
  current?: PaydayRow;
  next?: Payday;
  toAssign: Payday[];
  earlier: PaydayRow[];
};

const sharesOf = ({ shares }: Payday): string => addMoney(...shares.map(({ amount }) => amount));

const isMoreThanZero = (amount: string): boolean => compareMoney(amount, '0') > 0;

export const groupPaydays = ({
  paydays,
  usages,
  currentId,
  last,
}: PaydayGroupsInput): PaydayGroups => {
  const buildPeriod = ({ cutoff, budgets }: CutoffSummary): PayPeriod => {
    const isCurrent = cutoff.incomeId === currentId;
    const over = budgets
      .filter(({ isOver }) => isOver)
      .map(({ name, left }) => ({ name, amount: subtractMoney('0', left) }));
    const overTotal = addMoney(...over.map(({ amount }) => amount));
    const net = addMoney(...budgets.map(({ left }) => left));
    const usedTotal = addMoney(...budgets.map(({ used }) => used));
    const unspent = addMoney(net, overTotal);
    const kept = last?.incomeId === cutoff.incomeId ? last.left : unspent;
    const extras = paydays.filter(
      ({ day, receivedOn, isUpcoming }) =>
        day === null && !isUpcoming && receivedOn >= cutoff.start && receivedOn <= cutoff.end,
    );
    const unassigned = isCurrent
      ? addMoney(
          ...paydays
            .filter(({ id }) => id === cutoff.incomeId)
            .concat(extras)
            .map((payday) => payday.unassigned),
        )
      : '0.00';
    const left = isCurrent ? addMoney(net, unassigned) : kept;
    const allocated = addMoney(...budgets.map((budget) => budget.allocated), unassigned);

    return {
      isCurrent,
      start: cutoff.start,
      end: cutoff.end,
      left,
      over,
      used: isCurrent ? usedTotal : subtractMoney(usedTotal, overTotal),
      transferred: isCurrent ? '0.00' : subtractMoney(unspent, kept),
      percent: percentOf(left, allocated),
      extras: extras
        .map((extra) => ({
          id: extra.id,
          name: extra.name,
          amount: isCurrent ? extra.takeHome : sharesOf(extra),
        }))
        .filter(({ amount }) => isMoreThanZero(amount)),
    };
  };

  const received = paydays
    .filter(({ isUpcoming }) => !isUpcoming)
    .map((payday): PaydayRow => {
      const usage = usages.find(({ cutoff }) => cutoff.incomeId === payday.id);
      return { payday, period: usage ? buildPeriod(usage) : null };
    });

  const current = received.find(({ payday }) => payday.id === currentId);
  const currentExtraIds = new Set(current?.period?.extras.map(({ id }) => id));

  return {
    current,
    next: paydays.findLast(({ isUpcoming, day }) => isUpcoming && day !== null),
    toAssign: received
      .map(({ payday }) => payday)
      .filter(({ unassigned }) => isMoreThanZero(unassigned)),
    earlier: received.filter(
      ({ payday, period }) =>
        payday.id !== currentId &&
        !currentExtraIds.has(payday.id) &&
        (period !== null || !isMoreThanZero(payday.unassigned)),
    ),
  };
};
