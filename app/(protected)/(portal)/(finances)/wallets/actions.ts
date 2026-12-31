'use server';

import type { ActionResult } from '@/lib/action-result';
import { runAction } from '@/lib/run-action';

import { createWalletSchema, editWalletSchema, updateWalletSchema } from './schemas';
import { walletService } from './service';

export const createWallet = async (input: unknown): Promise<ActionResult> =>
  runAction(createWalletSchema, input, walletService.create);

export const updateWallet = async (input: unknown): Promise<ActionResult> =>
  runAction(updateWalletSchema, input, walletService.update);

export const editWallet = async (input: unknown): Promise<ActionResult> =>
  runAction(editWalletSchema, input, walletService.edit);
