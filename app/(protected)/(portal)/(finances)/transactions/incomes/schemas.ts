import { z } from 'zod';

import { dateSchema } from '@/lib/dates';
import { nameSchema } from '@/lib/form';
import {
  addMoney,
  amountTextSchema,
  compareMoney,
  moneyOrZeroSchema,
  moneySchema,
} from '@/lib/money';
import { canShareDate } from '@/lib/paydays';

import { dayOfMonthSchema } from '../schemas';

export const SAME_DATE_MESSAGE = 'Choose two days that never fall on the same date';

const mandatoryInputSchema = z.object({
  name: nameSchema,
  amount: amountTextSchema,
});

const mandatoryListSchema = z
  .array(mandatoryInputSchema)
  .max(20, 'Use 20 deductions or fewer')
  .transform((rows, ctx) =>
    rows.flatMap(({ name, amount }, index) => {
      if (amount === '') return [];
      const parsed = moneyOrZeroSchema.safeParse(amount);
      if (parsed.success) return Number(parsed.data) === 0 ? [] : [{ name, amount: parsed.data }];
      ctx.addIssue({
        code: 'custom',
        path: [index, 'amount'],
        message: parsed.error.issues[0].message,
      });
      return [];
    }),
  );

const typedDaySchema = z
  .string()
  .trim()
  .regex(/^\d{1,2}$/, 'Choose a day from 1 to 31')
  .transform(Number)
  .pipe(dayOfMonthSchema);

const isTakeHomePositive = (input: { amount: string; deductions: { amount: string }[] }): boolean =>
  compareMoney(input.amount, addMoney(...input.deductions.map(({ amount }) => amount))) >= 0;

const TAKE_HOME_ERROR = {
  path: ['amount'],
  message: 'Enter an amount that covers your deductions',
};

const setupIncomeSchema = z
  .object({
    day: typedDaySchema,
    amount: moneySchema,
    walletId: z.string('Choose a wallet').min(1, 'Choose a wallet').max(40),
    deductions: mandatoryListSchema,
  })
  .refine(isTakeHomePositive, TAKE_HOME_ERROR);

export type SetupIncome = z.infer<typeof setupIncomeSchema>;

export const setupIncomesSchema = z
  .array(setupIncomeSchema)
  .min(1, 'Add your salary')
  .max(2, 'Use 2 paydays or fewer')
  .refine((incomes) => new Set(incomes.map(({ day }) => day)).size === incomes.length, {
    path: [0, 'day'],
    message: 'Choose two different days',
  })
  .refine(
    ([first, second]) =>
      !first || !second || first.day === second.day || !canShareDate(first.day, second.day),
    {
      path: [0, 'day'],
      message: SAME_DATE_MESSAGE,
    },
  );

export const updateIncomeSchema = z
  .object({
    id: z.uuid(),
    day: z.union([typedDaySchema, z.null()]),
    amount: moneySchema,
    walletId: z.uuid('Choose a wallet'),
    deductions: mandatoryListSchema,
  })
  .refine(isTakeHomePositive, TAKE_HOME_ERROR);

export type UpdateIncome = z.infer<typeof updateIncomeSchema>;

export const createIncomeSchema = z.object({
  name: nameSchema,
  amount: moneySchema,
  walletId: z.uuid('Choose a wallet'),
  receivedOn: dateSchema,
});

export type CreateIncome = z.infer<typeof createIncomeSchema>;

export const allocateIncomeSchema = z.object({
  incomeId: z.uuid(),
  allocations: z
    .array(z.object({ budgetId: z.uuid(), amount: moneyOrZeroSchema }))
    .max(20)
    .refine((rows) => new Set(rows.map(({ budgetId }) => budgetId)).size === rows.length),
});

export type AllocateIncome = z.infer<typeof allocateIncomeSchema>;

export type PaydayShare = {
  budgetId: string;
  name: string;
  percent: number | null;
  amount: string;
};

export type Payday = {
  id: string;
  name: string;
  amount: string;
  receivedOn: string;
  day: number | null;
  walletId: string;
  walletName: string;
  deductions: { id: string; name: string; amount: string }[];
  takeHome: string;
  shares: PaydayShare[];
  unassigned: string;
  isDefault: boolean;
  isUpcoming: boolean;
};
