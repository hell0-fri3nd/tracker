import 'server-only';

import {
  findBudgetUsage,
  removeBudgetAllocations,
} from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import { AppError } from '@/lib/errors';
import { createId } from '@/lib/id';
import { toSlug } from '@/lib/slug';

import { budgetStore } from '../sample';
import {
  type Budget,
  type CreateBudget,
  MAX_BUDGETS,
  type RemoveBudget,
  type SetupPlan,
  TOO_MANY_BUDGETS_MESSAGE,
  type UpdatePlan,
} from './schemas';

const DEFAULTS = new Map<string, Pick<Budget, 'icon' | 'list' | 'isDaily'>>([
  ['offering', { icon: 'hand-heart', list: 'deductions', isDaily: false }],
  ['savings', { icon: 'piggy-bank', list: 'additions', isDaily: false }],
  ['expenses', { icon: 'receipt', list: 'deductions', isDaily: true }],
  ['wants', { icon: 'smile', list: 'deductions', isDaily: false }],
]);

const OTHER_DEFAULTS = { icon: 'wallet', list: 'deductions', isDaily: false } as const;

export const planService = {
  list: async (): Promise<Budget[]> => budgetStore.read(),

  create: async (input: CreateBudget): Promise<void> => {
    const budgets = await budgetStore.read();
    if (budgets.length >= MAX_BUDGETS) {
      throw new AppError(TOO_MANY_BUDGETS_MESSAGE, { name: TOO_MANY_BUDGETS_MESSAGE });
    }
    if (budgets.some(({ name }) => toSlug(name) === toSlug(input.name))) {
      const message = `You already have a budget named ${input.name}`;
      throw new AppError(message, { name: message });
    }
    await budgetStore.write((rows) => [
      ...rows,
      { ...OTHER_DEFAULTS, ...input, id: createId(), percent: 0, amount: null },
    ]);
  },

  update: async (plan: UpdatePlan): Promise<void> => {
    const changes = new Map(plan.budgets.map((budget) => [budget.id, budget]));
    const saved = await budgetStore.read();
    if (saved.length !== changes.size || saved.some(({ id }) => !changes.has(id))) {
      throw new AppError('Your budgets have changed since you opened this page. Refresh the page.');
    }
    await budgetStore.write((budgets) =>
      budgets.map((budget) => ({ ...budget, ...changes.get(budget.id) })),
    );
  },

  remove: async ({ id }: RemoveBudget): Promise<void> => {
    const usage = await findBudgetUsage(id);
    if (usage && (usage.logCount > 0 || usage.categories.length > 0)) {
      throw new AppError(
        `${usage.name} has transactions or categories, so it cannot be removed. Set it to 0% instead.`,
      );
    }
    if ((await budgetStore.read()).length === 1) throw new AppError('Keep at least one budget.');
    await removeBudgetAllocations(id);
    await budgetStore.write((budgets) => budgets.filter((budget) => budget.id !== id));
  },

  replaceAll: async (plan: SetupPlan): Promise<Map<string, Budget>> => {
    const budgets = new Map(
      plan.budgets.map((share): [string, Budget] => [
        share.id,
        { ...(DEFAULTS.get(share.id) ?? OTHER_DEFAULTS), ...share, id: createId() },
      ]),
    );
    await budgetStore.write(() => [...budgets.values()]);
    return budgets;
  },

  reset: (): void => budgetStore.reset(),
};
