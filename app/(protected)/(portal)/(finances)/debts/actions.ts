'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { payDebtSchema } from './schemas';
import { debtService } from './service';

export const payDebt = async (input: unknown): Promise<ActionResult> =>
  runAction(payDebtSchema, input, debtService.pay);
