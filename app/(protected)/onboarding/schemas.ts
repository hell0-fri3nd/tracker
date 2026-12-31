import 'server-only';

import { z } from 'zod';

import {
  createCategorySchema,
  setupPlanSchema,
} from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import { setupIncomesSchema } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import { setupWalletsSchema } from '@/app/(protected)/(portal)/(finances)/wallets/interface';

export const setupSchema = z.object({
  wallets: setupWalletsSchema,
  incomes: setupIncomesSchema,
  plan: setupPlanSchema,
  categories: z
    .array(createCategorySchema)
    .max(50, 'Use 50 categories or fewer')
    .refine(
      (rows) =>
        new Set(rows.map(({ budgetId, name }) => `${budgetId} ${name.toLowerCase()}`)).size ===
        rows.length,
      'Two categories in a budget have the same name. Rename one of them',
    ),
});

export type Setup = z.infer<typeof setupSchema>;
