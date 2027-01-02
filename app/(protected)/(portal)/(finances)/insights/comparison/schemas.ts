import { z } from 'zod';

import { monthSchema } from '@/lib/dates';

const pickedIdSchema = z.string().max(60).optional().catch(undefined);

export const insightFiltersSchema = z.object({
  month: monthSchema.optional().catch(undefined),
  by: z.enum(['category', 'budget']).catch('category'),
  pick: pickedIdSchema,
  against: pickedIdSchema,
});

export type InsightFilters = z.infer<typeof insightFiltersSchema>;

export type WeekTotal = {
  label: string;
  days: string;
  isCurrent: boolean;
  total: string | null;
  compare: string | null;
};

export type SpendingRow = {
  id: string;
  name: string;
  amount: string;
  previous: string;
  weeks: WeekTotal[];
};

export type Spending = {
  month: string;
  previousMonth: string;
  to: string;
  previousTo: string;
  isWhole: boolean;
  hasPrevious: boolean;
  all: SpendingRow;
  categories: SpendingRow[];
  budgets: SpendingRow[];
};
