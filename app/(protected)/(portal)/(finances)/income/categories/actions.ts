'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { createCategorySchema } from './schemas';
import { categoryService } from './service';

export const createCategory = async (input: unknown): Promise<ActionResult> =>
  runAction(createCategorySchema, input, categoryService.create);
