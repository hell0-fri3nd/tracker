'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { createBudgetSchema, removeBudgetSchema, updatePlanSchema } from './schemas';
import { planService } from './service';

export const createBudget = async (input: unknown): Promise<ActionResult> =>
  runAction(createBudgetSchema, input, planService.create);

export const updatePlan = async (input: unknown): Promise<ActionResult> =>
  runAction(updatePlanSchema, input, planService.update);

export const removeBudget = async (input: unknown): Promise<ActionResult> =>
  runAction(removeBudgetSchema, input, planService.remove);
