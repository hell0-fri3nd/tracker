'use server';

import { updateCategorySchema } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { removeByIdSchema } from './schemas';
import { cutoffService } from './service';

export const updateCategory = async (input: unknown): Promise<ActionResult> =>
  runAction(updateCategorySchema, input, cutoffService.updateCategory);

export const removeCategory = async (input: unknown): Promise<ActionResult> =>
  runAction(removeByIdSchema, input, cutoffService.removeCategory);
