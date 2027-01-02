import 'server-only';

import type { CreateWantItem, ItemWallet, UpdateWantItem, WantItem } from './schemas';
import { wantService, type Runner } from './service';

export type { CreateWantItem, ItemWallet, UpdateWantItem, WantItem } from './schemas';

export const listWantItems = async (incomeId: string): Promise<WantItem[]> =>
  wantService.list(incomeId);

export const findWantItem = async (id: string): Promise<WantItem | null> =>
  wantService.find(id);

export const createWantItem = async (
  input: CreateWantItem,
  tx?: Runner,
): Promise<WantItem> =>
  wantService.create(input, tx);

export const updateWantItem = async (input: UpdateWantItem): Promise<void> =>
  wantService.update(input);

export const removeWantItem = async (id: string): Promise<void> =>
  wantService.remove(id);

export const deleteWantsData = async (tx?: Runner): Promise<number> =>
  wantService.removeAll(tx);

export const copyWantItems = async (
  fromIncomeId: string,
  toIncomeId: string,
  tx?: Runner,
): Promise<void> => wantService.copy(fromIncomeId, toIncomeId, tx);

export const listWantWallets = async (): Promise<ItemWallet[]> => wantService.listWallets();
