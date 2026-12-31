import { addMoney, moneySchema, subtractMoney } from '@/lib/money';

import type { ExpenseDraft, ExpenseOptions } from './expense-options';

export type BudgetAfter = {
  name: string;
  allocated: string;
  left: string;
  hasAmount: boolean;
};

export const getBudgetAfter = (
  { budgets, cutoff }: ExpenseOptions,
  draft: ExpenseDraft,
  initial: ExpenseDraft,
): BudgetAfter | null => {
  const budget = budgets.find(({ id }) => id === draft.budgetId);
  const isInCutoff = (date: string) =>
    cutoff !== null && date >= cutoff.start && date <= cutoff.end;
  if (!budget || !isInCutoff(draft.datedOn)) return null;

  const { name, allocated } = budget;
  const amount = moneySchema.safeParse(draft.amount);
  if (!amount.success) return { name, allocated, left: budget.left, hasAmount: false };

  const isAlreadyCounted =
    initial.id !== '' && initial.budgetId === budget.id && isInCutoff(initial.datedOn);
  const before = isAlreadyCounted ? addMoney(budget.left, initial.amount) : budget.left;

  return { name, allocated, left: subtractMoney(before, amount.data), hasAmount: true };
};
