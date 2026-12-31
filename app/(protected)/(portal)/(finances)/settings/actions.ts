'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { updatePreferenceSchema } from './schemas';
import { settingsService } from './service';

export const updatePreference = async (input: unknown): Promise<ActionResult> =>
  runAction(updatePreferenceSchema, input, settingsService.updatePreference);
