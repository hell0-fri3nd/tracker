import 'server-only';

import type { Budget } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import type { Wallet } from '@/app/(protected)/(portal)/(finances)/wallets/interface';

import type {
  BudgetUsage,
  CutoffSummary,
  DailyPlan,
  LastCutoff,
  WalletBalance,
} from './cutoffs/schemas';
import { cutoffService } from './cutoffs/service';
import type { Payday, SetupIncome } from './incomes/schemas';
import { incomeService } from './incomes/service';
import type { LogEntry, LogFilters, UsualItem } from './logs/schemas';
import { logService } from './logs/service';

export type {
  BudgetUsage,
  CategoryUsage,
  Cutoff,
  CutoffSummary,
  DailyDay,
  DailyPlan,
  LastCutoff,
  WalletBalance,
} from './cutoffs/schemas';

export { setupIncomesSchema } from './incomes/schemas';

export type { Payday, SetupIncome } from './incomes/schemas';

export type { LogEntry, UsualItem } from './logs/schemas';

export const getCurrentCutoff = async (): Promise<CutoffSummary> => cutoffService.getCurrent();

export const listCutoffUsage = async (): Promise<CutoffSummary[]> => cutoffService.listUsage();

export const getDailyPlan = async (): Promise<DailyPlan> => cutoffService.getDailyPlan();

export const getLastCutoff = async (): Promise<LastCutoff | null> => cutoffService.getLast();

export const listWalletBalances = async (): Promise<WalletBalance[]> =>
  cutoffService.listBalances();

export const findBudgetUsage = async (id: string): Promise<BudgetUsage | undefined> =>
  cutoffService.findBudget(id);

export const removeBudgetAllocations = async (budgetId: string): Promise<void> =>
  cutoffService.removeAllocations(budgetId);

export const correctWalletBalance = async (wallet: Wallet, balance: string): Promise<void> =>
  cutoffService.correctBalance(wallet, balance);

export const listPaydays = async (): Promise<Payday[]> => incomeService.listPaydays();

export const hasOwnIncomes = async (): Promise<boolean> => incomeService.hasOwn();

export const listLogs = async (filters?: Partial<LogFilters>): Promise<LogEntry[]> =>
  logService.list(filters);

export const listLogMonths = async (): Promise<string[]> => logService.listMonths();

export const listUsualItems = async (): Promise<UsualItem[]> => logService.listUsual();

export const replaceIncomes = async (inputs: SetupIncome[], budgets: Budget[]): Promise<void> =>
  incomeService.replaceAll(inputs, budgets);

export const resetTransactions = (): void => cutoffService.reset();
