import type { Budget } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { type BudgetKey, budgetKeySchema } from '@/lib/budget-keys';
import { toSlug } from '@/lib/slug';

export { budgetKeySchema, type BudgetKey };

export type BudgetKeys = {
  keyOf: (budgetId: string | null) => BudgetKey | null;
  idOf: (key: BudgetKey | null) => string | null;
};

const toKey = (budget: Pick<Budget, 'id' | 'name'>): BudgetKey | null => {
  const byId = budgetKeySchema.safeParse(budget.id);
  if (byId.success) return byId.data;
  const byName = budgetKeySchema.safeParse(toSlug(budget.name));
  return byName.success ? byName.data : null;
};

export const readBudgetKeys = (budgets: Pick<Budget, 'id' | 'name'>[]): BudgetKeys => {
  const pairs = budgets.flatMap((budget) => {
    const key = toKey(budget);
    return key ? [{ id: budget.id, key }] : [];
  });
  const keys = new Map<string, BudgetKey>(pairs.map(({ id, key }) => [id, key]));
  const ids = new Map<BudgetKey, string>(pairs.map(({ id, key }) => [key, id]));

  return {
    keyOf: (budgetId) => (budgetId === null ? null : (keys.get(budgetId) ?? null)),
    idOf: (key) => (key === null ? null : (ids.get(key) ?? null)),
  };
};
