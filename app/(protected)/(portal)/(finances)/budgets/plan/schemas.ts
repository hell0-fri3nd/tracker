import { z } from 'zod';

import { nameSchema } from '@/lib/form';
import { iconNameSchema } from '@/lib/icon-names';
import { amountSchema, amountTextSchema, moneyOrZeroSchema } from '@/lib/money';
import { toSlug } from '@/lib/slug';

const percentSchema = z
  .number('Enter a percentage')
  .min(0, 'Enter 0% or more')
  .max(100, 'Enter 100% or less')
  .multipleOf(0.01, 'Use up to 2 decimal places');

const typedPercentSchema = z
  .string()
  .regex(/^(\d+\.?\d*|\.\d+|)$/, 'Enter a percentage')
  .transform(Number)
  .pipe(percentSchema);

export const MAX_BUDGETS = 20;

export const TOO_MANY_BUDGETS_MESSAGE = `Use ${MAX_BUDGETS} budgets or fewer`;

export const budgetListSchema = z.enum(['additions', 'deductions']);

export const budgetSchema = z.object({
  id: z.uuid(),
  name: nameSchema,
  icon: iconNameSchema,
  list: budgetListSchema,
  percent: percentSchema.nullable(),
  amount: amountSchema.nullable(),
  isDaily: z.boolean(),
});

export type Budget = z.infer<typeof budgetSchema>;

const budgetNameSchema = nameSchema
  .refine((name) => toSlug(name) !== 'new', 'Choose another name')
  .refine((name) => toSlug(name) !== '', 'Use at least one letter or number');

const createShareSchema = (idSchema: z.ZodType<string>) =>
  z
    .object({
      id: idSchema,
      name: budgetNameSchema,
      percent: z.string().trim().max(10, 'Enter 100% or less'),
      amount: amountTextSchema,
      isTyped: z.boolean(),
    })
    .transform(({ id, name, percent, amount, isTyped }, ctx) => {
      if (isTyped) {
        const parsed = moneyOrZeroSchema.safeParse(amount);
        if (parsed.success) return { id, name, percent: null, amount: parsed.data };
        ctx.addIssue({ code: 'custom', path: ['amount'], message: parsed.error.issues[0].message });
        return z.NEVER;
      }
      const parsed = typedPercentSchema.safeParse(percent);
      if (parsed.success) return { id, name, percent: parsed.data, amount: null };
      ctx.addIssue({ code: 'custom', path: ['percent'], message: parsed.error.issues[0].message });
      return z.NEVER;
    });

const createSharesSchema = (idSchema: z.ZodType<string>) =>
  z
    .array(createShareSchema(idSchema))
    .min(1, 'Add at least one budget')
    .max(MAX_BUDGETS, TOO_MANY_BUDGETS_MESSAGE)
    .superRefine((budgets, ctx) => {
      const slugs = budgets.map(({ name }) => toSlug(name));
      slugs.forEach((slug, position) => {
        if (slugs.indexOf(slug) === slugs.lastIndexOf(slug)) return;
        ctx.addIssue({
          code: 'custom',
          path: [position, 'name'],
          message: 'Two budgets have this name. Rename one of them',
        });
      });
    });

export const updatePlanSchema = z.object({ budgets: createSharesSchema(z.uuid()) });

export type UpdatePlan = z.infer<typeof updatePlanSchema>;

export const setupPlanSchema = z.object({
  budgets: createSharesSchema(z.string().min(1).max(40)),
});

export type SetupPlan = z.infer<typeof setupPlanSchema>;

export const createBudgetSchema = z.object({ name: budgetNameSchema, icon: iconNameSchema });

export type CreateBudget = z.infer<typeof createBudgetSchema>;

export const removeBudgetSchema = z.object({ id: z.uuid() });

export type RemoveBudget = z.infer<typeof removeBudgetSchema>;
