import { z } from 'zod';

import { deductionListSchema } from '@/components/custom/deduction-drafts';
import { dateSchema } from '@/lib/dates';
import { nameSchema } from '@/lib/form';
import type { WalletIconName } from '@/lib/icon-names';
import { dayOfMonthSchema } from '@/lib/ledger';
import { addMoney, compareMoney, moneyOrZeroSchema, moneySchema } from '@/lib/money';
import { canShareDate } from '@/lib/paydays';

import { budgetKeySchema } from '../lib/budget-key';

export const SAME_DATE_MESSAGE = 'Choose two days that never fall on the same date';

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
    deductions: deductionListSchema,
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

export const updateIncomeSchema = z.object({
  id: z.uuid(),
  day: z.union([typedDaySchema, z.null()]),
  // The date this one income really came in; empty keeps it
  receivedOn: dateSchema.nullable().default(null),
  amount: moneySchema,
  walletId: z.uuid('Choose a wallet'),
  deductions: deductionListSchema,
});

export type UpdateIncome = z.infer<typeof updateIncomeSchema>;

export const createIncomeSchema = z.object({
  name: nameSchema,
  amount: moneySchema,
  walletId: z.uuid('Choose a wallet'),
  receivedOn: dateSchema,
  isMonthly: z.boolean().default(false),
  // A monthly income whose first date is later, but this month's is already in hand
  isAlsoToday: z.boolean().default(false),
  deductions: deductionListSchema.default([]),
});

export type CreateIncome = z.infer<typeof createIncomeSchema>;

export const allocateIncomeSchema = z.object({
  incomeId: z.uuid(),
  allocations: z
    .array(z.object({ budgetId: budgetKeySchema, amount: moneyOrZeroSchema }))
    .max(20)
    .refine((rows) => new Set(rows.map(({ budgetId }) => budgetId)).size === rows.length),
});

export type AllocateIncome = z.infer<typeof allocateIncomeSchema>;

export const createPaydaySchema = z.object({
  day: typedDaySchema,
  amount: moneySchema,
  walletId: z.uuid('Choose a wallet'),
  deductions: deductionListSchema,
});

export type CreatePayday = z.infer<typeof createPaydaySchema>;

export const paydaySwitchSchema = z.object({
  day: dayOfMonthSchema,
  isOn: z.boolean(),
});

export type PaydaySwitch = z.infer<typeof paydaySwitchSchema>;

export type PaydaySetup = {
  id: string;
  day: number;
  amount: string;
  walletId: string;
  walletName: string;
  deductions: { id: string; name: string; amount: string }[];
  takeHome: string;
  isOn: boolean;
  nextDate: string;
};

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
  walletIcon: WalletIconName;
  deductions: { id: string; name: string; amount: string }[];
  takeHome: string;
  shares: PaydayShare[];
  unassigned: string;
  isDefault: boolean;
  isUpcoming: boolean;
};
