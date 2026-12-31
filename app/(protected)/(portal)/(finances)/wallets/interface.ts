import 'server-only';

import { walletService, type Writer } from './accounts/service';
import { balanceService } from './balances/service';
import type { CreateExpense, LogEntry, LogQuery, PayDebt, UsualItem } from './logs/schemas';
import { type LogRows, logService, type SetupMove } from './logs/service';
import type { CreateWallet, UpdateWallet, Wallet, WalletBalance, WalletHolding } from './schemas';

export { createExpenseSchema } from './logs/schemas';

export type { CreateExpense, LogEntry, LogQuery, PayDebt, UsualItem } from './logs/schemas';

export type { LogRows, SetupMove } from './logs/service';

export type { Writer as WalletWriter } from './accounts/service';

export { LEFTOVER_NAME } from './logs/service';

export { setupWalletsSchema } from './schemas';

export type { CreateWallet, Wallet, WalletBalance, WalletHolding, WalletIcon } from './schemas';

export const listWallets = async (): Promise<Wallet[]> => walletService.list();

export const hasOwnWallets = async (): Promise<boolean> => walletService.hasOwn();

export const replaceWallets = async (inputs: CreateWallet[], client?: Writer): Promise<Wallet[]> =>
  walletService.replaceAll(inputs, client);

export const moveSetupShares = async (moves: SetupMove[], client: Writer): Promise<void> =>
  logService.saveSetupMoves(moves, client);

export const updateWallet = async (input: UpdateWallet): Promise<void> =>
  walletService.update(input);

export const deleteWalletData = async (client: Writer): Promise<void> =>
  walletService.removeAll(client);

export const listWalletBalances = async (): Promise<WalletBalance[]> =>
  balanceService.list(await walletService.list());

export const listWalletHoldings = async (): Promise<WalletHolding[]> =>
  balanceService.listHoldings(await walletService.list());

export const listLogs = async (filters?: LogQuery): Promise<LogEntry[]> =>
  logService.list(filters);

export const listLogMonths = async (): Promise<string[]> => logService.listMonths();

export const listUsualItems = async (): Promise<UsualItem[]> => logService.listUsual();

export const readLogRows = async (): Promise<LogRows> => logService.readRows();

export const payDebt = async (input: PayDebt): Promise<void> => logService.payDebt(input);

export const createExpense = async (input: CreateExpense): Promise<void> =>
  logService.create(input);
