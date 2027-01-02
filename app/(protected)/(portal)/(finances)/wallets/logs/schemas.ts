import { z } from 'zod';

import { budgetKeySchema } from '@/lib/budget-keys';
import { dateSchema, monthSchema } from '@/lib/dates';
import { blankToNull, nameSchema, noteSchema } from '@/lib/form';
import { moneySchema } from '@/lib/money';
import { getToday } from '@/lib/today';

import type { WalletIcon } from '../schemas';

const optionalIdSchema = z.union(
  [z.uuid('Choose one from the list'), z.literal('').transform(() => null), z.null()],
  'Choose one from the list',
);

const optionalBudgetIdSchema = z.union(
  [budgetKeySchema, z.literal('').transform(() => null), z.null()],
  'Choose a budget',
);

const loggedDateSchema = dateSchema.refine(
  (date) => date <= getToday(),
  'Choose today or an earlier date',
);

const CATEGORY_MESSAGE = 'Choose a category or type a new one';

const categoryNameSchema = z
  .string(CATEGORY_MESSAGE)
  .trim()
  .min(1, CATEGORY_MESSAGE)
  .max(60, 'Use 60 characters or fewer');

export const createExpenseSchema = z.object({
  amount: moneySchema,
  budgetId: budgetKeySchema,
  categoryId: optionalIdSchema,
  categoryName: blankToNull(categoryNameSchema).optional(),
  name: nameSchema,
  description: noteSchema,
  datedOn: loggedDateSchema,
});

export type CreateExpense = z.infer<typeof createExpenseSchema>;

export const updateExpenseSchema = createExpenseSchema.extend({ id: z.uuid() });

export type UpdateExpense = z.infer<typeof updateExpenseSchema>;

export const addExpenseSchema = createExpenseSchema.extend({ categoryName: categoryNameSchema });

export const editExpenseSchema = updateExpenseSchema.extend({ categoryName: categoryNameSchema });

export const payDebtSchema = z.object({
  categoryId: z.uuid('Choose a debt'),
  budgetId: z
    .string('Choose the budget the money comes from.')
    .min(1, 'Choose the budget the money comes from.')
    .max(40, 'Choose the budget the money comes from.'),
  amount: moneySchema,
});

export type PayDebt = z.infer<typeof payDebtSchema>;

export const addMoneySchema = z.object({
  amount: moneySchema,
  budgetId: optionalBudgetIdSchema,
  categoryId: optionalIdSchema,
  description: noteSchema,
  datedOn: loggedDateSchema,
});

export type AddMoney = z.infer<typeof addMoneySchema>;

export const moveLeftoverSchema = z.object({
  incomeId: z.uuid(),
  amount: moneySchema,
  isEveryPayday: z.boolean(),
});

export type MoveLeftover = z.infer<typeof moveLeftoverSchema>;

export const removeLogSchema = z.object({ id: z.uuid() });

export const NO_BUDGET = 'none';

export const logFiltersSchema = z.object({
  q: z.string().trim().max(60).catch(''),
  month: monthSchema.optional().catch(undefined),
  budget: z.union([budgetKeySchema, z.literal(NO_BUDGET)]).optional().catch(undefined),
  wallet: z.uuid().optional().catch(undefined),
});

export type LogFilters = z.infer<typeof logFiltersSchema>;

export type LogQuery = Partial<LogFilters> & { categoryIds?: string[] };

export type LogEntry = {
  id: string;
  kind: 'expense' | 'payment' | 'transfer';
  name: string;
  description: string | null;
  amount: string;
  datedOn: string;
  walletId: string | null;
  walletName: string | null;
  walletIcon: WalletIcon | null;
  budgetId: string | null;
  budgetName: string | null;
  categoryId: string | null;
  categoryName: string | null;
};

export type UsualItem = Pick<LogEntry, 'id' | 'name' | 'amount' | 'budgetId' | 'categoryId'>;
