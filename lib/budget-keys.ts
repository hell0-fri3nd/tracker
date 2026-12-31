import { z } from 'zod';

export const BUDGET_KEYS = ['offering', 'savings', 'expenses', 'wants', 'debts'] as const;

export const budgetKeySchema = z.enum(BUDGET_KEYS, 'Choose a budget');

export type BudgetKey = z.infer<typeof budgetKeySchema>;
