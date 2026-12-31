'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { updateHomeLayoutSchema } from './schemas';
import { homeLayoutService } from './service';

export const updateHomeLayout = async (input: unknown): Promise<ActionResult> =>
  runAction(updateHomeLayoutSchema, input, homeLayoutService.update);
