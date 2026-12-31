import type { IncomeFieldsDraft } from './income-draft';

export type SahodDraft = IncomeFieldsDraft & { day: string };

export type PaydayDrafts = { first: SahodDraft; second: SahodDraft; hasSecond: boolean };

const sortByDay = (paydays: PaydayDrafts): PaydayDrafts =>
  Number(paydays.first.day) > Number(paydays.second.day)
    ? { ...paydays, first: paydays.second, second: paydays.first }
    : paydays;

export const listDays = ({ first, second, hasSecond }: PaydayDrafts): number[] =>
  [first.day, hasSecond ? second.day : ''].filter(Boolean).map(Number);

export const tapPayday = (paydays: PaydayDrafts, tapped: number): PaydayDrafts => {
  const { first, second, hasSecond } = paydays;
  const day = String(tapped);

  if (!hasSecond) {
    if (first.day === day) return { ...paydays, first: { ...first, day: '' } };
    if (first.day === '') return { ...paydays, first: { ...first, day } };
    return sortByDay({ first, second: { ...second, day }, hasSecond: true });
  }
  if (first.day === day) return { first: second, second: first, hasSecond: false };
  if (second.day === day) return { ...paydays, hasSecond: false };

  const isNearFirst =
    Math.abs(Number(first.day) - tapped) <= Math.abs(Number(second.day) - tapped);
  return sortByDay(
    isNearFirst
      ? { ...paydays, first: { ...first, day } }
      : { ...paydays, second: { ...second, day } },
  );
};

const getContents = ({ amount, walletId, deductions }: SahodDraft): string =>
  JSON.stringify([amount, walletId, deductions.map((row) => [row.name, row.amount])]);

export const hasDifferentSahods = ({ first, second }: PaydayDrafts): boolean =>
  getContents(first) !== getContents(second);
