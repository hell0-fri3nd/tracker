import { z } from 'zod';

import { moneySchema } from '@/lib/money';

export const payDebtSchema = z.object({
  categoryId: z.uuid('Choose a debt'),
  budgetId: z.uuid('Choose the budget the money comes from.'),
  amount: moneySchema,
});

export type PayDebt = z.infer<typeof payDebtSchema>;
