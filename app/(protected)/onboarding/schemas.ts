import 'server-only';

import { z } from 'zod';

import { setupIncomesSchema } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { setupWalletsSchema } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import {
  BUDGET_KEYS,
  budgetKeySchema,
  setupPlanSchema,
} from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { moneySchema } from '@/lib/money';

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
    .array(
      z.object({
        budgetId: budgetKeySchema,
        walletId: z.string().trim().min(1, 'Choose a wallet').max(60),
        amount: moneySchema,
      }),
    )
    .max(BUDGET_KEYS.length)
    .refine(
      (rows) => new Set(rows.map(({ budgetId }) => budgetId)).size === rows.length,
      'Each budget has one wallet. Refresh the page',
    ),
});

export type Setup = z.infer<typeof setupSchema>;
