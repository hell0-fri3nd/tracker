import { z } from 'zod';

import { moneySchema } from '@/lib/money';

export const payDebtSchema = z.object({
  categoryId: z.uuid('Choose a debt'),
  budgetId: z
    .string('Choose the budget the money comes from.')
    .min(1, 'Choose the budget the money comes from.')
    .max(40, 'Choose the budget the money comes from.'),
  amount: moneySchema,
});

export type PayDebt = z.infer<typeof payDebtSchema>;

export type DebtItem = {
  id: string;
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string;
};

export type CreateDebtItem = {
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string;
};

export type UpdateDebtItem = {
  id: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string;
};

export type ItemWallet = { id: string; walletId: string };
