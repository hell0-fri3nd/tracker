import { z } from 'zod';

import { dateSchema } from '@/lib/dates';
import { nameSchema } from '@/lib/form';
import { amountSchema } from '@/lib/money';

const scheduleSchema = z.enum(['once', 'monthly']);

export const budgetParamsSchema = z.object({
  budget: z
    .string()
    .max(200)
    .regex(/^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u),
});

export const dayOfMonthSchema = z
  .int('Choose a day from 1 to 31')
  .min(1, 'Choose a day from 1 to 31')
  .max(31, 'Choose a day from 1 to 31');

export const incomeRowSchema = z.object({
  id: z.uuid(),
  walletId: z.uuid(),
  name: nameSchema,
  amount: amountSchema,
  receivedOn: dateSchema,
  schedule: scheduleSchema,
  dayOfMonth: dayOfMonthSchema.nullable(),
});

export type IncomeRow = z.infer<typeof incomeRowSchema>;

export const allocationRowSchema = z.object({
  id: z.uuid(),
  incomeId: z.uuid(),
  budgetId: z.uuid(),
  percent: z.number().min(0).max(100).nullable(),
  amount: amountSchema,
});

export type AllocationRow = z.infer<typeof allocationRowSchema>;

export const deductionRowSchema = z.object({
  id: z.uuid(),
  walletId: z.uuid(),
  incomeId: z.uuid().nullable(),
  budgetId: z.uuid().nullable(),
  categoryId: z.uuid().nullable(),
  name: nameSchema,
  description: z.string().max(200).nullable(),
  targetAmount: amountSchema,
  amount: amountSchema,
  datedOn: dateSchema,
  schedule: scheduleSchema,
});

export type DeductionRow = z.infer<typeof deductionRowSchema>;

export const additionRowSchema = deductionRowSchema.extend({ deductionId: z.uuid().nullable() });

export type AdditionRow = z.infer<typeof additionRowSchema>;

export const ledgerSchema = z.object({
  incomes: z.array(incomeRowSchema),
  allocations: z.array(allocationRowSchema),
  deductions: z.array(deductionRowSchema),
  additions: z.array(additionRowSchema),
});

export type Ledger = z.infer<typeof ledgerSchema>;
