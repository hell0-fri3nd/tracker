import 'server-only';

import type { CreateOfferingItem, ItemWallet, OfferingItem, UpdateOfferingItem } from './schemas';
import { offeringService, type Runner } from './service';

export type { CreateOfferingItem, ItemWallet, OfferingItem, UpdateOfferingItem } from './schemas';

export const listOfferingItems = async (incomeId: string): Promise<OfferingItem[]> =>
  offeringService.list(incomeId);

export const findOfferingItem = async (id: string): Promise<OfferingItem | null> =>
  offeringService.find(id);

export const createOfferingItem = async (
  input: CreateOfferingItem,
  tx?: Runner,
): Promise<OfferingItem> =>
  offeringService.create(input, tx);

export const updateOfferingItem = async (input: UpdateOfferingItem): Promise<void> =>
  offeringService.update(input);

export const removeOfferingItem = async (id: string): Promise<void> =>
  offeringService.remove(id);

export const deleteOfferingData = async (tx?: Runner): Promise<number> =>
  offeringService.removeAll(tx);

export const copyOfferingItems = async (
  fromIncomeId: string,
  toIncomeId: string,
  tx?: Runner,
): Promise<void> => offeringService.copy(fromIncomeId, toIncomeId, tx);

export const listOfferingWallets = async (): Promise<ItemWallet[]> => offeringService.listWallets();
