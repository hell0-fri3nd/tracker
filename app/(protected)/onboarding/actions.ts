'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { setupSchema } from './schemas';
import { saveSetup } from './service';

export const finishSetup = async (input: unknown): Promise<ActionResult> =>
  runAction(setupSchema, input, saveSetup);
