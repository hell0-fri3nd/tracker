'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { saveSetup } from './save-setup';
import { setupSchema } from './schemas';

export const finishSetup = async (input: unknown): Promise<ActionResult> =>
  runAction(setupSchema, input, saveSetup);
