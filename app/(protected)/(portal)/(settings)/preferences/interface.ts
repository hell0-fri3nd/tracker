import 'server-only';

import type { HomeLayout } from './home-layout/schemas';
import { homeLayoutService } from './home-layout/service';
import type { Preference } from './schemas';
import { scoldingService } from './scolding/service';
import { preferenceService, type Queryable } from './service';
import type { Budget, BudgetKey, SetupPlan, SplitMode } from './split/schemas';
import { planService } from './split/service';

export { BUDGET_KEYS, budgetKeySchema, setupPlanSchema } from './split/schemas';

export type { HomeLayout, HomeSection } from './home-layout/schemas';

export type { Preference } from './schemas';

export type { Queryable } from './service';

export type { Budget, BudgetKey, SetupPlan, SplitMode } from './split/schemas';

export const listBudgets = async (): Promise<Budget[]> => planService.list();

export const getSplitMode = async (): Promise<SplitMode> => planService.getMode();

export const previewBudgets = (plan: SetupPlan): Map<BudgetKey, Budget> =>
  planService.preview(plan);

export const createPreference = async (plan: SetupPlan, client?: Queryable): Promise<void> =>
  planService.create(plan, client);

export const deletePreference = async (client?: Queryable): Promise<void> =>
  preferenceService.remove(client);

export const hasPreference = async (): Promise<boolean> => preferenceService.has();

export const getPreference = async (): Promise<Preference> => {
  const { homeLayout, isScoldingOn } = await preferenceService.get();
  return { homeLayout, isScoldingOn };
};

export const getHomeLayout = async (): Promise<HomeLayout> => homeLayoutService.get();

export const isScoldingOn = async (): Promise<boolean> => scoldingService.isOn();
