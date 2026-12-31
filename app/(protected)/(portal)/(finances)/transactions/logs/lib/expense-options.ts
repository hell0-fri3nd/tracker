import { z } from 'zod';

import type { IconName } from '@/lib/icon-names';
import { trimAmount } from '@/lib/money';
import type { ExpenseTarget } from '@/stores/add-expense-store';

import type { LogEntry, UsualItem } from '../schemas';

const FALLBACK_NAME = 'Expense';

export type PastExpense = Pick<LogEntry, 'budgetId' | 'categoryId' | 'name' | 'walletId'>;

export type ExpenseOptions = {
  budgets: {
    id: string;
    name: string;
    icon: IconName;
    isDaily: boolean;
    allocated: string;
    left: string;
  }[];
  categories: { id: string; budgetId: string; name: string; icon: IconName }[];
  wallets: { id: string; name: string; balance: string }[];
  usualItems: UsualItem[];
  pastExpenses: PastExpense[];
  cutoff: { start: string; end: string } | null;
  walletId: string;
  today: string;
};

const expenseDraftSchema = z.object({
  id: z.string(),
  amount: z.string(),
  budgetId: z.string(),
  categoryId: z.string(),
  name: z.string(),
  description: z.string(),
  datedOn: z.string(),
  walletId: z.string(),
});

export type ExpenseDraft = z.infer<typeof expenseDraftSchema>;

type DraftTarget = Pick<ExpenseDraft, 'budgetId' | 'categoryId'>;

export const getAutoName = (
  { budgets, categories }: ExpenseOptions,
  { budgetId, categoryId }: DraftTarget,
): string =>
  categories.find(({ id }) => id === categoryId)?.name ??
  budgets.find(({ id }) => id === budgetId)?.name ??
  FALLBACK_NAME;

export const fillName = (options: ExpenseOptions, draft: ExpenseDraft): ExpenseDraft => ({
  ...draft,
  name: draft.name.trim() || getAutoName(options, draft),
});

export const createNamedDraftSchema = (
  options: ExpenseOptions,
): z.ZodType<ExpenseDraft, ExpenseDraft> =>
  expenseDraftSchema.transform((draft) => fillName(options, draft));

export const chooseWallet = (
  { pastExpenses, walletId }: ExpenseOptions,
  { budgetId, categoryId }: DraftTarget,
): string => {
  const inCategory = pastExpenses.find((past) => past.categoryId === categoryId);
  const inBudget = pastExpenses.find((past) => past.budgetId === budgetId);
  return inCategory?.walletId ?? inBudget?.walletId ?? walletId;
};

export const createExpenseDraft = (
  options: ExpenseOptions,
  target: ExpenseTarget | null,
): ExpenseDraft => {
  const daily = options.budgets.find(({ isDaily }) => isDaily) ?? options.budgets[0];
  const category = options.categories.find(({ id }) => id === target?.categoryId);
  const picked = {
    budgetId: target?.budgetId ?? daily?.id ?? '',
    categoryId: category?.id ?? '',
  };

  return {
    ...picked,
    id: '',
    amount: '',
    name: '',
    description: '',
    datedOn: options.today,
    walletId: chooseWallet(options, picked),
  };
};

export const toExpenseDraft = (log: LogEntry): ExpenseDraft => ({
  id: log.id,
  amount: trimAmount(log.amount),
  budgetId: log.budgetId ?? '',
  categoryId: log.categoryId ?? '',
  name: log.name,
  description: log.description ?? '',
  datedOn: log.datedOn,
  walletId: log.walletId,
});
