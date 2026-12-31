'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import {
  createExpenseSchema,
  createTransferSchema,
  moveLeftoverSchema,
  removeLogSchema,
  updateExpenseSchema,
} from './schemas';
import { logService } from './service';

export const createExpense = async (input: unknown): Promise<ActionResult> =>
  runAction(createExpenseSchema, input, logService.create);

export const updateExpense = async (input: unknown): Promise<ActionResult> =>
  runAction(updateExpenseSchema, input, logService.update);

export const removeLog = async (input: unknown): Promise<ActionResult> =>
  runAction(removeLogSchema, input, logService.remove);

export const createTransfer = async (input: unknown): Promise<ActionResult> =>
  runAction(createTransferSchema, input, logService.transfer);

export const moveLeftover = async (input: unknown): Promise<ActionResult> =>
  runAction(moveLeftoverSchema, input, logService.moveLeftover);
