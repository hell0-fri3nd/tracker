import { monthOf } from '@/lib/dates';
import { compareMoney } from '@/lib/money';

import type { Payday } from '../incomes/schemas';

export type PaydayGroups = {
  comingUp: Payday[];
  thisPeriod: Payday[];
  earlier: { month: string; paydays: Payday[] }[];
};

export const groupPaydays = (paydays: Payday[], periodStart: string): PaydayGroups => {
  const received = paydays.filter(({ isUpcoming }) => !isUpcoming);
  const older = received.filter(({ receivedOn }) => receivedOn < periodStart);

  return {
    comingUp: paydays
      .filter(({ isUpcoming }) => isUpcoming)
      .toSorted((a, b) => a.receivedOn.localeCompare(b.receivedOn)),
    thisPeriod: received.filter(({ receivedOn }) => receivedOn >= periodStart),
    earlier: [...Map.groupBy(older, ({ receivedOn }) => monthOf(receivedOn)).entries()].map(
      ([month, rows]) => ({ month, paydays: rows }),
    ),
  };
};

export const listUnassigned = (paydays: Payday[]): Payday[] =>
  paydays.filter(
    ({ isUpcoming, unassigned }) => !isUpcoming && compareMoney(unassigned, '0') > 0,
  );
