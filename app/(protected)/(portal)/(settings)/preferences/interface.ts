import 'server-only';

import type { HomeLayout } from './home-layout/schemas';
import { homeLayoutService } from './home-layout/service';
import type { Preference } from './schemas';
import { scoldingService } from './scolding/service';
import type { Budget, SetupPlan, SplitMode } from './split/schemas';
import { planService } from './split/service';

export { setupPlanSchema } from './split/schemas';

export type { HomeLayout, HomeSection } from './home-layout/schemas';

export type { Preference } from './schemas';

export type { Budget, SetupPlan, SplitMode } from './split/schemas';

export const listBudgets = async (): Promise<Budget[]> => planService.list();

export const getSplitMode = async (): Promise<SplitMode> => planService.getMode();

export const replaceBudgets = async (plan: SetupPlan): Promise<Map<string, Budget>> =>
  planService.replaceAll(plan);

export const resetBudgets = (): void => planService.reset();

export const getPreference = async (): Promise<Preference> => {
  const [homeLayout, isOn] = await Promise.all([homeLayoutService.get(), scoldingService.isOn()]);
  return { homeLayout, isScoldingOn: isOn };
};

export const getHomeLayout = async (): Promise<HomeLayout> => homeLayoutService.get();

export const isScoldingOn = async (): Promise<boolean> => scoldingService.isOn();

export const resetPreference = (): void => homeLayoutService.reset();
