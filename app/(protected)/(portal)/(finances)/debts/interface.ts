import 'server-only';

import type { CreateDebtItem, DebtItem, ItemWallet, UpdateDebtItem } from './schemas';
import { debtService, type Runner } from './service';

export type { CreateDebtItem, DebtItem, ItemWallet, UpdateDebtItem } from './schemas';

export const listDebtItems = async (): Promise<DebtItem[]> => debtService.list();

export const findDebtItem = async (id: string): Promise<DebtItem | null> => debtService.find(id);

export const createDebtItem = async (
  input: CreateDebtItem,
  tx?: Runner,
): Promise<DebtItem> =>
  debtService.create(input, tx);

export const updateDebtItem = async (input: UpdateDebtItem): Promise<void> =>
  debtService.update(input);

export const removeDebtItem = async (id: string): Promise<void> => debtService.remove(id);

export const deleteDebtsData = async (tx?: Runner): Promise<number> =>
  debtService.removeAll(tx);

export const listDebtWallets = async (): Promise<ItemWallet[]> => debtService.listWallets();
