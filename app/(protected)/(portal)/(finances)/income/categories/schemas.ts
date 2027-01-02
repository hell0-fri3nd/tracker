import { z } from 'zod';

import { blankToNull, nameSchema } from '@/lib/form';
import { iconNameSchema } from '@/lib/icon-names';
import { amountSchema, amountTextSchema, moneySchema } from '@/lib/money';

import { budgetKeySchema } from '../lib/budget-key';

export const categoryKindSchema = z.enum(['regular', 'bill', 'debt', 'goal'], 'Choose a category type');

export type CategoryKind = z.infer<typeof categoryKindSchema>;

export const categorySchema = z.object({
  id: z.uuid(),
  budgetId: budgetKeySchema,
  walletId: z.uuid(),
  name: nameSchema,
  icon: iconNameSchema,
  kind: categoryKindSchema,
  amount: amountSchema.nullable(),
  totalAmount: amountSchema.nullable(),
  isEveryPayday: z.boolean(),
});

export type Category = z.infer<typeof categorySchema>;

const inputSchema = z.object({
  budgetId: z.string().min(1, 'Choose a budget').max(40),
  walletId: z.uuid('Choose a wallet'),
  name: nameSchema,
  icon: iconNameSchema,
  kind: categoryKindSchema,
  amount: blankToNull(moneySchema),
  totalAmount: blankToNull(amountTextSchema),
  isEveryPayday: z.boolean().default(true),
});

type CategoryInput = z.infer<typeof inputSchema>;

const checkTotal = <T extends CategoryInput>(input: T, ctx: z.RefinementCtx): T => {
  if (input.kind === 'bill' && input.amount === null) {
    ctx.addIssue({ code: 'custom', path: ['amount'], message: 'Enter the bill amount' });
    return z.NEVER;
  }
  if (input.kind === 'regular' || input.kind === 'bill') return { ...input, totalAmount: null };

  const total = moneySchema.safeParse(input.totalAmount ?? '');
  if (total.success) return { ...input, totalAmount: total.data, isEveryPayday: true };
  ctx.addIssue({ code: 'custom', path: ['totalAmount'], message: total.error.issues[0].message });
  return z.NEVER;
};

export const createCategorySchema = inputSchema.transform(checkTotal);

export type CreateCategory = z.infer<typeof createCategorySchema>;

export type NamedCategory = Pick<CreateCategory, 'budgetId' | 'name'>;

export const updateCategorySchema = inputSchema
  .extend({ id: z.uuid() })
  .transform(checkTotal);

export type UpdateCategory = z.infer<typeof updateCategorySchema>;

export const moveCategoryWalletSchema = z.object({
  id: z.uuid(),
  walletId: z.uuid('Choose a wallet'),
});

export type MoveCategoryWallet = z.infer<typeof moveCategoryWalletSchema>;
