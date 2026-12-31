'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { deleteAccountSchema } from './schemas';
import { accountService } from './service';

export const deleteAccount = async (input: unknown): Promise<ActionResult> =>
  runAction(deleteAccountSchema, input, accountService.remove);
