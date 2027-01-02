'use server';

import type { z } from 'zod';

import {
  createCategory,
  createCategorySchema,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import {
  createExpense,
  createExpenseSchema,
} from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import type { ActionResult } from '@/lib/action-result';
import { AppError } from '@/lib/errors';
import { runAction } from '@/lib/run-action';
import { getToday } from '@/lib/today';

import {
  type AskResult,
  askSchema,
  readyExpenseSchema,
  saveDebtSchema,
  saveGoalSchema,
} from './schemas';
import { chatService } from './service';

export const askKallen = async (formData: FormData): Promise<AskResult> => {
  const parsed = askSchema.safeParse({
    text: formData.get('text') ?? '',
    image: formData.get('image'),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check your message, then send it again' };
  }

  try {
    return { ok: true, reply: await chatService.reply(parsed.data) };
  } catch (error) {
    if (error instanceof AppError) return { ok: false, error: error.message };
    console.error(error);
    return { ok: false, error: 'K.A.L.L.E.N did not answer. Send your message again.' };
  }
};

type CategoryInput = z.input<typeof createCategorySchema>;

const expenseSchema = readyExpenseSchema
  .transform(({ name, amount, budget }): z.input<typeof createExpenseSchema> => ({
    amount,
    budgetId: budget ?? '',
    categoryId: null,
    name,
    description: null,
    datedOn: getToday(),
  }))
  .pipe(createExpenseSchema);

const goalSchema = saveGoalSchema
  .transform(({ name, amount, budget, walletId }): CategoryInput => ({
    budgetId: budget ?? '',
    walletId,
    name,
    icon: 'target',
    kind: 'goal',
    amount: null,
    totalAmount: amount,
    isEveryPayday: true,
  }))
  .pipe(createCategorySchema);

const debtSchema = saveDebtSchema
  .transform(({ name, amount, walletId }): CategoryInput => ({
    budgetId: 'debts',
    walletId,
    name,
    icon: 'hand-coins',
    kind: 'debt',
    amount: null,
    totalAmount: amount,
    isEveryPayday: true,
  }))
  .pipe(createCategorySchema);

export const saveExpenseProposal = async (input: unknown): Promise<ActionResult> =>
  runAction(expenseSchema, input, createExpense);

export const saveGoalProposal = async (input: unknown): Promise<ActionResult> =>
  runAction(goalSchema, input, createCategory);

export const saveDebtProposal = async (input: unknown): Promise<ActionResult> =>
  runAction(debtSchema, input, createCategory);
