import { z } from 'zod';

import { deductionListSchema } from '@/components/custom/deduction-drafts';
import { dayOfMonthSchema } from '@/lib/ledger';
import { moneySchema } from '@/lib/money';

const typedDaySchema = z
  .string('Choose a day from 1 to 31')
  .trim()
  .regex(/^\d{1,2}$/, 'Choose a day from 1 to 31')
  .transform(Number)
  .pipe(dayOfMonthSchema);

const paydayFieldsSchema = z.object({
  day: typedDaySchema,
  amount: moneySchema,
  walletId: z.uuid('Choose a wallet'),
  deductions: deductionListSchema,
});

export const editPaydaySchema = paydayFieldsSchema.extend({ id: z.uuid() });

export type EditPayday = z.infer<typeof editPaydaySchema>;

export const addPaydaySchema = paydayFieldsSchema;

export type AddPayday = z.infer<typeof addPaydaySchema>;

export const switchPaydaySchema = z.object({
  day: dayOfMonthSchema,
  isOn: z.boolean(),
});

export type SwitchPayday = z.infer<typeof switchPaydaySchema>;
