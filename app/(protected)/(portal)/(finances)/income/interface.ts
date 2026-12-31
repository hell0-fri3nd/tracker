import 'server-only';

import type { Budget } from '@/app/(protected)/(portal)/(settings)/preferences/interface';

import type { Category, CreateCategory, UpdateCategory } from './categories/schemas';
import { categoryService } from './categories/service';
import type {
  CreatePayday,
  Payday,
  PaydaySetup,
  PaydaySwitch,
  SetupIncome,
  UpdateIncome,
} from './incomes/schemas';
import { incomeService } from './incomes/service';
import type { CutoffSummary, DailyPlan, LastCutoff } from './pay-periods/schemas';
import { cutoffService } from './pay-periods/service';

export { createCategorySchema, updateCategorySchema } from './categories/schemas';

export type { Category, CategoryKind, CreateCategory, UpdateCategory } from './categories/schemas';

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

export const replaceIncomes = async (inputs: SetupIncome[], budgets: Budget[]): Promise<void> =>
  incomeService.replaceAll(inputs, budgets);

export const listCategories = async (): Promise<Category[]> => categoryService.list();

export const replaceCategories = async (inputs: CreateCategory[]): Promise<void> =>
  categoryService.replaceAll(inputs);

export const updateCategory = async (input: UpdateCategory): Promise<void> =>
  categoryService.update(input);

export const resetCategories = (): void => categoryService.reset();

export const resetTransactions = (): void => cutoffService.reset();

export const resetPaydaySwitches = (): void => incomeService.resetSwitches();
