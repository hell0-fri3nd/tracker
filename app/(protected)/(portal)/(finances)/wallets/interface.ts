import 'server-only';

import { walletService } from './accounts/service';
import { balanceService } from './balances/service';
import type { LogEntry, LogQuery, PayDebt, UsualItem } from './logs/schemas';
import { logService } from './logs/service';
import type { CreateWallet, UpdateWallet, Wallet, WalletBalance, WalletHolding } from './schemas';

export type { LogEntry, LogQuery, PayDebt, UsualItem } from './logs/schemas';

export { setupWalletsSchema } from './schemas';

export type { CreateWallet, Wallet, WalletBalance, WalletHolding, WalletIcon } from './schemas';

export const listWallets = async (): Promise<Wallet[]> => walletService.list();

export const hasOwnWallets = async (): Promise<boolean> => walletService.hasOwn();

export const replaceWallets = async (inputs: CreateWallet[]): Promise<Wallet[]> =>
  walletService.replaceAll(inputs);

export const updateWallet = async (input: UpdateWallet): Promise<void> =>
  walletService.update(input);

export const openWalletsOn = async (ids: string[], openedOn: string): Promise<void> =>
  walletService.openOn(ids, openedOn);

export const resetWallets = (): void => walletService.reset();

export const listWalletBalances = async (): Promise<WalletBalance[]> =>
  balanceService.list(await walletService.list());

export const listWalletHoldings = async (): Promise<WalletHolding[]> =>
  balanceService.listHoldings(await walletService.list());

export const listLogs = async (filters?: LogQuery): Promise<LogEntry[]> =>
  logService.list(filters);

export const listLogMonths = async (): Promise<string[]> => logService.listMonths();

export const listUsualItems = async (): Promise<UsualItem[]> => logService.listUsual();

export const payDebt = async (input: PayDebt): Promise<void> => logService.payDebt(input);
