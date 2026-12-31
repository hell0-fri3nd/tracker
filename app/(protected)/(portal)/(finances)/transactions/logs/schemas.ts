import { z } from 'zod';

import { dateSchema, monthSchema } from '@/lib/dates';
import { nameSchema, noteSchema } from '@/lib/form';
import { moneySchema } from '@/lib/money';
import { getToday } from '@/lib/today';

const optionalIdSchema = z.union(
  [z.uuid('Choose one from the list'), z.literal('').transform(() => null), z.null()],
  'Choose one from the list',
);

const loggedDateSchema = dateSchema.refine(
  (date) => date <= getToday(),
  'Choose today or an earlier date',
);

export const createExpenseSchema = z.object({
  amount: moneySchema,
  budgetId: z.uuid('Choose a budget'),
  categoryId: optionalIdSchema,
  name: nameSchema,
  description: noteSchema,
  datedOn: loggedDateSchema,
  walletId: z.uuid('Choose a wallet'),
});

export type CreateExpense = z.infer<typeof createExpenseSchema>;

export const updateExpenseSchema = createExpenseSchema.extend({ id: z.uuid() });

export type UpdateExpense = z.infer<typeof updateExpenseSchema>;

export const createTransferSchema = z
  .object({
    amount: moneySchema,
    fromWalletId: z.uuid('Choose a wallet'),
    toWalletId: z.uuid('Choose a wallet'),
    budgetId: optionalIdSchema,
    categoryId: optionalIdSchema,
    datedOn: loggedDateSchema,
  })
  .refine((input) => input.fromWalletId !== input.toWalletId, {
    path: ['toWalletId'],
    message: 'Choose a different wallet',
  });

export type CreateTransfer = z.infer<typeof createTransferSchema>;

export const moveLeftoverSchema = z
  .object({
    incomeId: z.uuid(),
    amount: moneySchema,
    fromWalletId: z.uuid('Choose a wallet'),
    toWalletId: z.uuid('Choose a wallet'),
    isEveryPayday: z.boolean(),
  })
  .refine((input) => input.fromWalletId !== input.toWalletId, {
    path: ['toWalletId'],
    message: 'Choose a different wallet',
  });

export type MoveLeftover = z.infer<typeof moveLeftoverSchema>;

export const removeLogSchema = z.object({ id: z.uuid() });

export const logFiltersSchema = z.object({
  q: z.string().trim().max(60).catch(''),
  month: monthSchema.optional().catch(undefined),
  budget: z.uuid().optional().catch(undefined),
});

export type LogFilters = z.infer<typeof logFiltersSchema>;

export type LogEntry = {
  id: string;
  kind: 'expense' | 'payment' | 'transfer';
  name: string;
  description: string | null;
  amount: string;
  datedOn: string;
  walletId: string;
  walletName: string;
  toWalletName: string | null;
  budgetId: string | null;
  budgetName: string | null;
  categoryId: string | null;
  categoryName: string | null;
};

export type UsualItem = Pick<
  LogEntry,
  'id' | 'name' | 'amount' | 'budgetId' | 'categoryId' | 'walletId'
>;
