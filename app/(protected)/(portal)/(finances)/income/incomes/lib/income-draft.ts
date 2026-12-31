import type { DeductionDraft } from '@/components/custom/deduction-drafts';
import { trimAmount } from '@/lib/money';

import type { Payday } from '../schemas';

export type MandatoryDraft = DeductionDraft;

export type IncomeDraft = {
  id: string;
  day: string | null;
  amount: string;
  walletId: string;
  deductions: MandatoryDraft[];
};

export type IncomeFieldsDraft = Omit<IncomeDraft, 'id' | 'day'>;

const toMandatoryDrafts = ({ deductions }: Payday): MandatoryDraft[] =>
  deductions.map(({ id, name, amount }) => ({ key: id, name, amount: trimAmount(amount) }));

export const toIncomeDraft = (payday: Payday): IncomeDraft => ({
  id: payday.id,
  day: payday.day === null || !payday.isDefault ? null : String(payday.day),
  amount: trimAmount(payday.amount),
  walletId: payday.walletId,
  deductions: toMandatoryDrafts(payday),
});
