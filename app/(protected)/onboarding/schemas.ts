import 'server-only';

import { z } from 'zod';

import {
  createCategorySchema,
  setupIncomesSchema,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { setupWalletsSchema } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { setupPlanSchema } from '@/app/(protected)/(portal)/(settings)/preferences/interface';

const SETUP_BUDGET_IDS = ['offering', 'savings', 'expenses', 'wants', 'debts'] as const;

const fixedPlanSchema = setupPlanSchema.refine(
  ({ budgets }) =>
    budgets.length === SETUP_BUDGET_IDS.length &&
    budgets.every(({ id }, position) => id === SETUP_BUDGET_IDS[position]),
  {
    path: ['budgets'],
    message: 'Keep the five budgets: Offering, Savings, Expenses, Wants and Debts. Refresh the page',
  },
);

export const setupSchema = z.object({
  wallets: setupWalletsSchema,
  incomes: setupIncomesSchema,
  plan: fixedPlanSchema,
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
