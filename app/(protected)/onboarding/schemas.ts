import 'server-only';

import { z } from 'zod';

import {
  createCategorySchema,
  setupIncomesSchema,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { setupWalletsSchema } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import {
  BUDGET_KEYS,
  budgetKeySchema,
  setupPlanSchema,
} from '@/app/(protected)/(portal)/(settings)/preferences/interface';

const fixedPlanSchema = setupPlanSchema.refine(
  ({ budgets }) =>
    budgets.length === BUDGET_KEYS.length &&
    budgets.every(({ id }, position) => id === BUDGET_KEYS[position]),
  {
    path: ['budgets'],
    message: 'Keep the five budgets: Offering, Savings, Expenses, Wants and Debts. Refresh the page',
  },
);

export const setupSchema = z.object({
  wallets: setupWalletsSchema,
  incomes: setupIncomesSchema,
  plan: fixedPlanSchema,
  budgetWallets: z
    .array(z.object({ budgetId: budgetKeySchema, walletId: z.string().min(1).max(40) }))
    .max(BUDGET_KEYS.length)
    .default([]),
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
