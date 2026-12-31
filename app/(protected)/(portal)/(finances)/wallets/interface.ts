import 'server-only';

import type { CreateWallet, UpdateWallet, Wallet } from './schemas';
import { walletService } from './service';

export { setupWalletsSchema } from './schemas';

export type { CreateWallet, Wallet, WalletIcon } from './schemas';

export const listWallets = async (): Promise<Wallet[]> => walletService.list();

export const hasOwnWallets = async (): Promise<boolean> => walletService.hasOwn();

export const replaceWallets = async (inputs: CreateWallet[]): Promise<Wallet[]> =>
  walletService.replaceAll(inputs);

export const updateWallet = async (input: UpdateWallet): Promise<void> =>
  walletService.update(input);

export const openWalletsOn = async (ids: string[], openedOn: string): Promise<void> =>
  walletService.openOn(ids, openedOn);

export const resetWallets = (): void => walletService.reset();
