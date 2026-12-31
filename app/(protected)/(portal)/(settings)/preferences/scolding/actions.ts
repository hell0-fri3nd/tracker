'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { updateScoldingSchema } from './schemas';
import { scoldingService } from './service';

export const updateScolding = async (input: unknown): Promise<ActionResult> =>
  runAction(updateScoldingSchema, input, scoldingService.update);
