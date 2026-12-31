import 'server-only';

import type { Category, CreateCategory, UpdateCategory } from './categories/schemas';
import { categoryService } from './categories/service';
import type { Budget, SetupPlan } from './plan/schemas';
import { planService } from './plan/service';

export { createCategorySchema, updateCategorySchema } from './categories/schemas';

export { setupPlanSchema } from './plan/schemas';

export type { Category, CategoryKind, CreateCategory, UpdateCategory } from './categories/schemas';

export type { Budget, SetupPlan } from './plan/schemas';

export const listBudgets = async (): Promise<Budget[]> => planService.list();

export const listCategories = async (): Promise<Category[]> => categoryService.list();

export const replaceBudgets = async (plan: SetupPlan): Promise<Map<string, Budget>> =>
  planService.replaceAll(plan);

export const replaceCategories = async (inputs: CreateCategory[]): Promise<void> =>
  categoryService.replaceAll(inputs);

export const updateCategory = async (input: UpdateCategory): Promise<void> =>
  categoryService.update(input);

export const removeCategory = async (id: string): Promise<void> => categoryService.remove(id);

export const resetBudgets = (): void => {
  planService.reset();
  categoryService.reset();
};
