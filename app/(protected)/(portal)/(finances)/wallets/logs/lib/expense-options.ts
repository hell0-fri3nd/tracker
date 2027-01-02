import { z } from 'zod';

import type { IconName, WalletIconName } from '@/lib/icon-names';
import { padAmount } from '@/lib/money';
import type { ExpenseTarget } from '@/stores/add-expense-store';

import type { LogEntry, UsualItem } from '../schemas';

export type PastExpense = Pick<LogEntry, 'budgetId' | 'categoryId' | 'name'>;

export type ExpenseOptions = {
  budgets: {
    id: string;
    name: string;
    icon: IconName;
    isDaily: boolean;
    allocated: string;
    left: string;
  }[];
  categories: { id: string; budgetId: string; walletId: string; name: string; icon: IconName }[];
  wallets: { id: string; name: string; icon: WalletIconName; balance: string }[];
  usualItems: UsualItem[];
  pastExpenses: PastExpense[];
  cutoff: { start: string; end: string } | null;
  today: string;
};

const expenseDraftSchema = z.object({
  id: z.string(),
  amount: z.string(),
  budgetId: z.string(),
  categoryId: z.string(),
  categoryName: z.string(),
  name: z.string(),
  description: z.string(),
  datedOn: z.string(),
});

export type ExpenseDraft = z.infer<typeof expenseDraftSchema>;

export type ExpenseCategory = ExpenseOptions['categories'][number];

export const DEBTS_BUDGET_ID = 'debts';

export const listBudgetCategories = (
  { categories, pastExpenses }: ExpenseOptions,
  budgetId: string,
): ExpenseCategory[] => {
  const lastUsed = (id: string) => {
    const index = pastExpenses.findIndex(({ categoryId }) => categoryId === id);
    return index === -1 ? pastExpenses.length : index;
  };
  return categories
    .filter((category) => category.budgetId === budgetId)
    .toSorted((a, b) => lastUsed(a.id) - lastUsed(b.id));
};

export const findCategoryByName = (
  options: ExpenseOptions,
  budgetId: string,
  name: string,
): ExpenseCategory | undefined => {
  const wanted = name.trim().toLowerCase();
  if (wanted === '') return undefined;
  return listBudgetCategories(options, budgetId).find(
    (category) => category.name.toLowerCase() === wanted,
  );
};

export type ExpenseWallet = ExpenseOptions['wallets'][number];

export const findItemWallet = (
  { categories, wallets }: ExpenseOptions,
  categoryId: string,
): ExpenseWallet | null => {
  const walletId = categories.find(({ id }) => id === categoryId)?.walletId;
  return wallets.find(({ id }) => id === walletId) ?? null;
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
    categoryName: category?.name ?? '',
    id: '',
    amount: '',
    name: '',
    description: '',
    datedOn: options.today,
  };
};

export const toExpenseDraft = (log: LogEntry): ExpenseDraft => ({
  id: log.id,
  amount: padAmount(log.amount),
  budgetId: log.budgetId ?? '',
  categoryId: log.categoryId ?? '',
  categoryName: log.categoryName ?? '',
  name: log.name,
  description: log.description ?? '',
  datedOn: log.datedOn,
});
