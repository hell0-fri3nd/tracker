import 'server-only';

import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { AppError } from '@/lib/errors';
import { createId } from '@/lib/id';

import { categoryStore } from './sample';
import type { Category, CreateCategory, UpdateCategory } from './schemas';

const assertCanSave = async (input: CreateCategory, id?: string): Promise<void> => {
  const [budgets, categories] = await Promise.all([listBudgets(), categoryStore.read()]);
  const budget = budgets.find((row) => row.id === input.budgetId);
  if (!budget) throw new AppError('Choose a budget', { budgetId: 'Choose a budget' });

  const isTaken = categories.some(
    (row) =>
      row.id !== id &&
      row.budgetId === input.budgetId &&
      row.name.toLowerCase() === input.name.toLowerCase(),
  );
  if (!isTaken) return;

  const message = `${budget.name} already has a category named ${input.name}`;
  throw new AppError(message, { name: message });
};

export const categoryService = {
  list: async (): Promise<Category[]> => categoryStore.read(),

  create: async (input: CreateCategory): Promise<void> => {
    await assertCanSave(input);
    await categoryStore.write((rows) => [...rows, { ...input, id: createId() }]);
  },

  update: async (input: UpdateCategory): Promise<void> => {
    await assertCanSave(input, input.id);
    await categoryStore.write((rows) => rows.map((row) => (row.id === input.id ? input : row)));
  },

  remove: async (id: string): Promise<void> =>
    categoryStore.write((rows) => rows.filter((row) => row.id !== id)),

  replaceAll: async (inputs: CreateCategory[]): Promise<void> =>
    categoryStore.write(() => inputs.map((input) => ({ ...input, id: createId() }))),

  reset: (): void => categoryStore.reset(),
};
