import { z } from 'zod';

import { BUDGET_KEYS, type BudgetKey, budgetKeySchema } from '@/lib/budget-keys';
import { nameSchema } from '@/lib/form';
import { iconNameSchema } from '@/lib/icon-names';
import { amountSchema, amountTextSchema, moneyOrZeroSchema } from '@/lib/money';

export { BUDGET_KEYS, budgetKeySchema, type BudgetKey };

export const BUDGET_COUNT = BUDGET_KEYS.length;

export const splitModeSchema = z.enum(['percent', 'manual']);

export type SplitMode = z.infer<typeof splitModeSchema>;

const KEEP_BUDGETS = 'Keep the five budgets: Offering, Savings, Expenses, Wants and Debts. Refresh the page';

const hasEachBudget = (rows: { id: BudgetKey }[]): boolean =>
  new Set(rows.map(({ id }) => id)).size === BUDGET_COUNT;

const percentSchema = z
  .number('Enter 0 to 100')
  .min(0, 'Enter 0 to 100')
  .max(100, 'Enter 0 to 100')
  .multipleOf(0.01, 'Use up to 2 decimal places');

const typedPercentSchema = z
  .string()
  .regex(/^(\d+\.?\d*|\.\d+|)$/, 'Enter 0 to 100')
  .transform(Number)
  .pipe(percentSchema);

export const budgetListSchema = z.enum(['additions', 'deductions']);

export const budgetSchema = z.object({
  id: budgetKeySchema,
  name: nameSchema,
  icon: iconNameSchema,
  list: budgetListSchema,
  percent: percentSchema.nullable(),
  amount: amountSchema.nullable(),
  isDaily: z.boolean(),
});

export type Budget = z.infer<typeof budgetSchema>;

const shareFields = {
  percent: z.string().trim().max(10, 'Enter 0 to 100'),
  amount: amountTextSchema,
  isTyped: z.boolean(),
};

type ShareFields = { percent: string; amount: string; isTyped: boolean };

type ParsedShare = { percent: number | null; amount: string | null };

const parseShare = (
  { percent, amount, isTyped }: ShareFields,
  ctx: z.RefinementCtx,
): ParsedShare => {
  if (isTyped) {
    const parsed = moneyOrZeroSchema.safeParse(amount);
    if (parsed.success) return { percent: null, amount: parsed.data };
    ctx.addIssue({ code: 'custom', path: ['amount'], message: 'Enter ₱0 or more' });
    return { percent: null, amount: null };
  }
  const parsed = typedPercentSchema.safeParse(percent);
  if (parsed.success) return { percent: parsed.data, amount: null };
  ctx.addIssue({ code: 'custom', path: ['percent'], message: parsed.error.issues[0].message });
  return { percent: null, amount: null };
};

const setupShareSchema = z
  .object({ id: budgetKeySchema, name: nameSchema, ...shareFields })
  .transform(({ id, name, ...share }, ctx) => ({ id, name, ...parseShare(share, ctx) }));

const draftShareSchema = z
  .object({ id: budgetKeySchema, ...shareFields })
  .transform(({ id, ...share }, ctx) => ({ id, ...parseShare(share, ctx) }));

export const setupPlanSchema = z.object({
  splitMode: splitModeSchema.default('percent'),
  budgets: z
    .array(setupShareSchema)
    .min(1, 'Add your budgets')
    .max(BUDGET_COUNT, `Use ${BUDGET_COUNT} budgets`),
});

export type SetupPlan = z.infer<typeof setupPlanSchema>;

export const splitDraftSchema = z.object({
  mode: splitModeSchema,
  budgets: z.array(draftShareSchema).length(BUDGET_COUNT).refine(hasEachBudget, KEEP_BUDGETS),
});

export const updateSplitSchema = z
  .object({
    mode: splitModeSchema,
    budgets: z
      .array(z.object({ id: budgetKeySchema, value: z.string().trim().max(40) }))
      .length(BUDGET_COUNT)
      .refine(hasEachBudget, KEEP_BUDGETS),
  })
  .transform(({ mode, budgets }, ctx) => {
    const shares = budgets.map(({ id, value }, position) => {
      if (mode === 'manual') {
        const parsed = moneyOrZeroSchema.safeParse(value);
        if (parsed.success) return { id, percent: null, amount: parsed.data };
        ctx.addIssue({ code: 'custom', path: ['budgets', position, 'amount'], message: 'Enter ₱0 or more' });
        return { id, percent: null, amount: null };
      }
      const parsed = typedPercentSchema.safeParse(value);
      if (parsed.success) return { id, percent: parsed.data, amount: null };
      ctx.addIssue({ code: 'custom', path: ['budgets', position, 'percent'], message: 'Enter 0 to 100' });
      return { id, percent: null, amount: null };
    });
    return { mode, budgets: shares };
  });

export type UpdateSplit = z.infer<typeof updateSplitSchema>;

export const splitFormSchema = z.object({
  mode: splitModeSchema,
  budgets: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      percent: z.string(),
      amount: z.string(),
      isTyped: z.boolean(),
    }),
  ),
});
