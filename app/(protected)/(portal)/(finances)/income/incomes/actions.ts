'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { allocateIncomeSchema, createIncomeSchema, updateIncomeSchema } from './schemas';
import { incomeService } from './service';

export const createIncome = async (input: unknown): Promise<ActionResult> =>
  runAction(createIncomeSchema, input, incomeService.create);

export const updateIncome = async (input: unknown): Promise<ActionResult> =>
  runAction(updateIncomeSchema, input, incomeService.update);

export const allocateIncome = async (input: unknown): Promise<ActionResult> =>
  runAction(allocateIncomeSchema, input, incomeService.allocate);
