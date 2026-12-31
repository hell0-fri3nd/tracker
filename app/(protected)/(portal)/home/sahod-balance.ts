import type { Payday } from '@/app/(protected)/(portal)/(finances)/income/interface';
import type { LogEntry } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { listDates } from '@/lib/dates';
import { addMoney, subtractMoney } from '@/lib/money';

export type BalanceDay = { date: string; left: string };

export type SahodBalance = { opening: string; days: BalanceDay[] };

type BuildSahodBalanceInput = {
  start: string;
  today: string;
  left: string;
  logs: LogEntry[];
  paydays: Payday[];
};

export const buildSahodBalance = ({
  start,
  today,
  left,
  logs,
  paydays,
}: BuildSahodBalanceInput): SahodBalance => {
  const used = logs.filter(({ budgetId, datedOn }) => budgetId !== null && datedOn >= start);
  const sumUsed = (isCounted: (date: string) => boolean): string =>
    addMoney(...used.filter(({ datedOn }) => isCounted(datedOn)).map(({ amount }) => amount));
  const sumReceived = (isCounted: (date: string) => boolean): string =>
    addMoney(
      ...paydays.filter(({ receivedOn }) => isCounted(receivedOn)).map(({ takeHome }) => takeHome),
    );

  return {
    opening: sumReceived((date) => date === start),
    days: listDates(start, today).map((date) => ({
      date,
      left: subtractMoney(
        addMoney(left, sumUsed((loggedOn) => loggedOn > date)),
        sumReceived((receivedOn) => receivedOn > date),
      ),
    })),
  };
};
