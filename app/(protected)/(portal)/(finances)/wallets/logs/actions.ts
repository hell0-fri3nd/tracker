'use server';

import {
  moveCategoryWallet,
  moveCategoryWalletSchema,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import {
  addExpenseSchema,
  addMoneySchema,
  createExpenseSchema,
  editExpenseSchema,
  moveLeftoverSchema,
  removeLogSchema,
} from './schemas';
import { logService } from './service';

export const createExpense = async (input: unknown): Promise<ActionResult> =>
  runAction(createExpenseSchema, input, logService.create);

export const addExpense = async (input: unknown): Promise<ActionResult> =>
  runAction(addExpenseSchema, input, logService.create);

export const editExpense = async (input: unknown): Promise<ActionResult> =>
  runAction(editExpenseSchema, input, logService.update);

export const removeLog = async (input: unknown): Promise<ActionResult> =>
  runAction(removeLogSchema, input, logService.remove);

export const addMoney = async (input: unknown): Promise<ActionResult> =>
  runAction(addMoneySchema, input, logService.addMoney);

export const moveLeftover = async (input: unknown): Promise<ActionResult> =>
  runAction(moveLeftoverSchema, input, logService.moveLeftover);

// Moves the category of an expense to another wallet, from the wallet logo in Add expense
export const moveExpenseWallet = async (input: unknown): Promise<ActionResult> =>
  runAction(moveCategoryWalletSchema, input, moveCategoryWallet);
