import 'server-only';

import type { CreateSavingItem, ItemWallet, SavingItem, UpdateSavingItem } from './schemas';
import { savingService, type Runner } from './service';

export type { CreateSavingItem, ItemWallet, SavingItem, UpdateSavingItem } from './schemas';

export const listSavingItems = async (incomeId: string): Promise<SavingItem[]> =>
  savingService.list(incomeId);

export const findSavingItem = async (id: string): Promise<SavingItem | null> =>
  savingService.find(id);

export const createSavingItem = async (
  input: CreateSavingItem,
  tx?: Runner,
): Promise<SavingItem> =>
  savingService.create(input, tx);

export const updateSavingItem = async (input: UpdateSavingItem): Promise<void> =>
  savingService.update(input);

export const removeSavingItem = async (id: string): Promise<void> =>
  savingService.remove(id);

export const deleteSavingsData = async (tx?: Runner): Promise<number> =>
  savingService.removeAll(tx);

export const copySavingItems = async (
  fromIncomeId: string,
  toIncomeId: string,
  tx?: Runner,
): Promise<void> => savingService.copy(fromIncomeId, toIncomeId, tx);

export const listSavingWallets = async (): Promise<ItemWallet[]> => savingService.listWallets();
