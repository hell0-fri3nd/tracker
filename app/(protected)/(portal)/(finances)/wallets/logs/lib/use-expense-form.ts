import { useState } from 'react';

import { z } from 'zod';

import type { Action } from '@/lib/action-result';
import { padAmount } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';
import { useAddExpenseStore } from '@/stores/add-expense-store';

import { createExpenseSchema, type UsualItem } from '../schemas';
import {
  chooseWallet,
  createNamedDraftSchema,
  type ExpenseDraft,
  type ExpenseOptions,
  fillName,
  getAutoName,
} from './expense-options';

type UseExpenseFormOptions = {
  initial: ExpenseDraft;
  options: ExpenseOptions;
  action: Action;
  onSaved: (draft: ExpenseDraft) => void;
};

export type ExpenseForm = Omit<ReturnType<typeof useDraftForm<ExpenseDraft>>, 'change'> & {
  change: (changes: Partial<Pick<ExpenseDraft, 'amount' | 'datedOn' | 'description'>>) => void;
  pickTarget: (budgetId: string, categoryId: string) => void;
  pickUsual: (item: UsualItem) => void;
  pickName: (name: string) => void;
  typeName: (name: string) => void;
  pickWallet: (walletId: string) => void;
};

export const useExpenseForm = ({
  initial,
  options,
  action,
  onSaved,
}: UseExpenseFormOptions): ExpenseForm => {
  const isNew = initial.id === '';
  const namedDraftSchema = createNamedDraftSchema(options);
  const setStoredBudget = useAddExpenseStore((state) => state.setBudgetId);
  const [pickedName, setPickedName] = useState(
    initial.name === getAutoName(options, initial) ? initial.name : '',
  );
  const [isWalletPicked, setIsWalletPicked] = useState(!isNew);
  const { draft, change, ...form } = useDraftForm({
    initial,
    schema: namedDraftSchema.pipe(z.any().pipe(createExpenseSchema)),
    action: async (input) => action(namedDraftSchema.parse(input)),
    onSaved: (saved) => onSaved(fillName(options, saved)),
  });

  const pickTarget = (budgetId: string, categoryId: string) => {
    if (isNew) setStoredBudget(budgetId);
    change({
      budgetId,
      categoryId,
      name: draft.name === pickedName ? '' : draft.name,
      walletId: isWalletPicked
        ? draft.walletId
        : chooseWallet(options, { budgetId, categoryId }),
    });
  };

  const pickUsual = (item: UsualItem) => {
    const budgetId = item.budgetId ?? draft.budgetId;
    setStoredBudget(budgetId);
    setPickedName(item.name);
    change({
      amount: padAmount(item.amount),
      name: item.name,
      budgetId,
      categoryId: item.categoryId ?? '',
      walletId: isWalletPicked ? draft.walletId : item.walletId,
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

  const pickWallet = (walletId: string) => {
    setIsWalletPicked(true);
    change({ walletId });
  };

  return { ...form, draft, change, pickTarget, pickUsual, pickName, typeName, pickWallet };
};
