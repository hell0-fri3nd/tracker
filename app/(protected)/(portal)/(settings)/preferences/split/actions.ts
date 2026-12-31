'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { updateSplitSchema } from './schemas';
import { planService } from './service';

export const updateSplit = async (input: unknown): Promise<ActionResult> =>
  runAction(updateSplitSchema, input, planService.update);
