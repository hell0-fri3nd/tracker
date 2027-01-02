import 'server-only';

import type { Budget } from '@/app/(protected)/(portal)/(settings)/preferences/interface';

import type {
  Category,
  CreateCategory,
  MoveCategoryWallet,
  NamedCategory,
  UpdateCategory,
} from './categories/schemas';
import { categoryService, type StarterCategory } from './categories/service';
import type {
  CreatePayday,
  Payday,
  PaydaySetup,
  PaydaySwitch,
  SetupIncome,
  UpdateIncome,
} from './incomes/schemas';
import {
  incomeService,
  type PaydayLedger,
  type ReceivedShares,
  type Writer,
} from './incomes/service';
import type { CutoffSummary, DailyPlan, LastCutoff } from './pay-periods/schemas';
import { cutoffService } from './pay-periods/service';

export {
  createCategorySchema,
  moveCategoryWalletSchema,
  updateCategorySchema,
} from './categories/schemas';

export type {
  Category,
  CategoryKind,
  CreateCategory,
  NamedCategory,
  UpdateCategory,
} from './categories/schemas';

export type { StarterCategory } from './categories/service';

export type { PaydayLedger, Writer as IncomeWriter } from './incomes/service';

export { budgetKeySchema, readBudgetKeys } from './lib/budget-key';

export type { BudgetKey, BudgetKeys } from './lib/budget-key';

export {
  createPaydaySchema,
  paydaySwitchSchema,
  setupIncomesSchema,
  updateIncomeSchema,
} from './incomes/schemas';

export type {
  CreatePayday,
  Payday,
  PaydaySetup,
  PaydaySwitch,
  SetupIncome,
  UpdateIncome,
} from './incomes/schemas';

export type {
  BudgetUsage,
  CategoryUsage,
  Cutoff,
  CutoffSummary,
  DailyDay,
  DailyPlan,
  LastCutoff,
} from './pay-periods/schemas';

export const getCurrentCutoff = async (): Promise<CutoffSummary> => cutoffService.getCurrent();

export const listCutoffUsage = async (): Promise<CutoffSummary[]> => cutoffService.listUsage();

export const getDailyPlan = async (): Promise<DailyPlan> => cutoffService.getDailyPlan();

export const getLastCutoff = async (): Promise<LastCutoff | null> => cutoffService.getLast();

export const listPaydays = async (): Promise<Payday[]> => incomeService.listPaydays();

export const listPaydaySetups = async (): Promise<PaydaySetup[]> => incomeService.listSetups();

export const updateDefaultPayday = async (input: UpdateIncome): Promise<void> =>
  incomeService.update(input);

export const createDefaultPayday = async (input: CreatePayday): Promise<void> =>
  incomeService.createDefault(input);

export const setPaydayOn = async (input: PaydaySwitch): Promise<void> =>
  incomeService.setOn(input);

export const hasOwnIncomes = async (): Promise<boolean> => incomeService.hasOwn();

export const replaceIncomes = async (
  inputs: SetupIncome[],
  budgets: Budget[],
  client?: Writer,
): Promise<void> => incomeService.replaceAll(inputs, budgets, client);

export const readPaydayLedger = async (): Promise<PaydayLedger> => incomeService.readLedger();

export const findCurrentIncomeId = async (client?: Writer): Promise<string | null> =>
  client ? incomeService.findCurrentIdWith(client) : incomeService.findCurrentId();

export const findReceivedShares = async (client: Writer): Promise<ReceivedShares | null> =>
  incomeService.findReceivedShares(client);

export const deleteIncomeData = async (client: Writer): Promise<void> =>
  incomeService.removeAll(client);

export const listCategories = async (): Promise<Category[]> => categoryService.list();

export const listItemWallets = async (): Promise<Map<string, string>> =>
  categoryService.listItemWallets();

export const createCategory = async (input: CreateCategory): Promise<void> =>
  categoryService.create(input);

export const createNamedCategory = async (input: NamedCategory, client: Writer): Promise<string> =>
  categoryService.createNamed(input, client);

export const toStarterCategory = (starter: StarterCategory): CreateCategory =>
  categoryService.toStarter(starter);

export const replaceCategories = async (
  inputs: CreateCategory[],
  client?: Writer,
): Promise<void> => categoryService.replaceAll(inputs, client);

export const updateCategory = async (input: UpdateCategory): Promise<void> =>
  categoryService.update(input);

export const moveCategoryWallet = async (input: MoveCategoryWallet): Promise<void> =>
  categoryService.moveWallet(input);
