import { z } from 'zod';

import { nameSchema } from '@/lib/form';
import { addMoney, amountTextSchema, moneyOrZeroSchema } from '@/lib/money';

export type DeductionDraft = { key: string; name: string; amount: string };

export const SUGGESTED_DEDUCTIONS = ['SSS', 'PhilHealth', 'Pag-IBIG', 'Withholding tax'] as const;

const MAX_DEDUCTIONS = 20;

const toNameKey = (name: string): string => name.trim().toLowerCase();

export const sumDeductions = (deductions: { amount: string }[]): string =>
  addMoney(...deductions.map(({ amount }) => amount));

export const deductionListSchema = z
  .array(z.object({ name: z.string().max(60, 'Use 60 characters or fewer'), amount: amountTextSchema }))
  .max(MAX_DEDUCTIONS, `Use ${MAX_DEDUCTIONS} deductions or fewer`)
  .transform((rows, ctx) =>
    rows.flatMap(({ name, amount }, index) => {
      if (amount.trim() === '' && name.trim() === '') return [];
      if (amount.trim() === '') return [];
      const parsedName = nameSchema.safeParse(name);
      if (!parsedName.success) {
        ctx.addIssue({ code: 'custom', path: [index, 'name'], message: 'Name this deduction' });
        return [];
      }
      const isRepeated = rows
        .slice(0, index)
        .some((row) => row.amount.trim() !== '' && toNameKey(row.name) === toNameKey(name));
      if (isRepeated) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'name'],
          message: `You already have ${parsedName.data}. Use another name.`,
        });
        return [];
      }
      const parsedAmount = moneyOrZeroSchema.safeParse(amount);
      if (!parsedAmount.success) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'amount'],
          message: parsedAmount.error.issues[0]?.message ?? 'Enter an amount above ₱0',
        });
        return [];
      }
      if (Number(parsedAmount.data) === 0) {
        ctx.addIssue({ code: 'custom', path: [index, 'amount'], message: 'Enter an amount above ₱0' });
        return [];
      }
      return [{ name: parsedName.data, amount: parsedAmount.data }];
    }),
  );
