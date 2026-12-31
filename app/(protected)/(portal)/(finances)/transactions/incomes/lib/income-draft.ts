import { trimAmount } from '@/lib/money';

import type { Payday } from '../schemas';

export type MandatoryDraft = { key: string; name: string; amount: string };

export type IncomeDraft = {
  id: string;
  day: string | null;
  amount: string;
  walletId: string;
  deductions: MandatoryDraft[];
};

export type IncomeFieldsDraft = Omit<IncomeDraft, 'id' | 'day'>;

const SUGGESTED_DEDUCTIONS: readonly string[] = ['SSS', 'PhilHealth', 'Pag-IBIG', 'Tax'];

export const isSuggestedDeduction = ({ key, name }: MandatoryDraft): boolean =>
  key === name && SUGGESTED_DEDUCTIONS.includes(key);

const toMandatoryDrafts = ({ day, deductions }: Payday): MandatoryDraft[] => {
  const saved = deductions.map(({ id, name, amount }) => ({
    key: id,
    name,
    amount: trimAmount(amount),
  }));
  if (day === null) return saved;

  const suggested = SUGGESTED_DEDUCTIONS.map((name) => ({
    name,
    match: saved.find((row) => row.name === name),
  }));
  const matchedKeys = suggested.flatMap(({ match }) => match?.key ?? []);

  return [
    ...suggested.map(({ name, match }) => ({ key: name, name, amount: match?.amount ?? '' })),
    ...saved.filter(({ key }) => !matchedKeys.includes(key)),
  ];
};

export const toIncomeDraft = (payday: Payday): IncomeDraft => ({
  id: payday.id,
  day: payday.day === null || !payday.isDefault ? null : String(payday.day),
  amount: trimAmount(payday.amount),
  walletId: payday.walletId,
  deductions: toMandatoryDrafts(payday),
});
