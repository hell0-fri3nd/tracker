import { useState } from 'react';

import type { Action } from '@/lib/action-result';
import { padAmount } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';
import { useAddExpenseStore } from '@/stores/add-expense-store';

import { addExpenseSchema, editExpenseSchema, type UsualItem } from '../schemas';
import { type ExpenseDraft, type ExpenseOptions, findCategoryByName } from './expense-options';

type UseExpenseFormOptions = {
  initial: ExpenseDraft;
  options: ExpenseOptions;
  action: Action;
  onSaved: (draft: ExpenseDraft) => void;
};

export type ExpenseForm = Omit<ReturnType<typeof useDraftForm<ExpenseDraft>>, 'change'> & {
  change: (changes: Partial<Pick<ExpenseDraft, 'amount' | 'datedOn' | 'description'>>) => void;
  pickBudget: (budgetId: string) => void;
  typeCategory: (categoryName: string) => void;
  pickUsual: (item: UsualItem) => void;
  pickName: (name: string) => void;
  typeName: (name: string) => void;
};

export const useExpenseForm = ({
  initial,
  options,
  action,
  onSaved,
}: UseExpenseFormOptions): ExpenseForm => {
  const isNew = initial.id === '';
  const setStoredBudget = useAddExpenseStore((state) => state.setBudgetId);
  const [pickedName, setPickedName] = useState('');
  const { draft, change, ...form } = useDraftForm({
    initial,
    schema: isNew ? addExpenseSchema : editExpenseSchema,
    action,
    onSaved,
  });

  const pickBudget = (budgetId: string) => {
    if (budgetId === draft.budgetId) return;
    if (isNew) setStoredBudget(budgetId);
    change({
      budgetId,
      categoryId: '',
      categoryName: '',
      name: draft.name === pickedName ? '' : draft.name,
    });
  };

  const typeCategory = (categoryName: string) => {
    const categoryId = findCategoryByName(options, draft.budgetId, categoryName)?.id ?? '';
    change({ categoryName, categoryId });
  };

  const pickUsual = (item: UsualItem) => {
    const budgetId = item.budgetId ?? draft.budgetId;
    const category = options.categories.find(({ id }) => id === item.categoryId);
    const categoryId = category?.id ?? '';
    setStoredBudget(budgetId);
    setPickedName(item.name);
    change({
      amount: padAmount(item.amount),
      name: item.name,
      budgetId,
      categoryId,
      categoryName: category?.name ?? '',
    });
  };

  const pickName = (name: string) => {
    setPickedName(name);
    change({ name });
  };

  const typeName = (name: string) => {
    setPickedName('');
    change({ name });
  };

  return { ...form, draft, change, pickBudget, typeCategory, pickUsual, pickName, typeName };
};
