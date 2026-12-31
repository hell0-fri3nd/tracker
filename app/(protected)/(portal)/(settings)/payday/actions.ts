'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { addPaydaySchema, editPaydaySchema, switchPaydaySchema } from './schemas';
import { paydayService } from './service';

export const editPayday = async (input: unknown): Promise<ActionResult> =>
  runAction(editPaydaySchema, input, paydayService.edit);

export const addPayday = async (input: unknown): Promise<ActionResult> =>
  runAction(addPaydaySchema, input, paydayService.add);

export const switchPayday = async (input: unknown): Promise<ActionResult> =>
  runAction(switchPaydaySchema, input, paydayService.switch);
