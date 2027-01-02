'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { clearDataSchema, deleteAccountSchema, signOutSchema } from './schemas';
import { accountService } from './service';

export const deleteAccount = async (input: unknown): Promise<ActionResult> =>
  runAction(deleteAccountSchema, input, accountService.remove);

export const clearData = async (input: unknown): Promise<ActionResult> =>
  runAction(clearDataSchema, input, accountService.clear);

export const signOut = async (input: unknown): Promise<ActionResult> =>
  runAction(signOutSchema, input, accountService.signOut);
