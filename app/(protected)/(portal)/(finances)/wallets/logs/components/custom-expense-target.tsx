'use client';

import type { ReactNode } from 'react';

import CustomBudgetTiles from '@/components/custom/custom-budget-tiles';

import type { ExpenseDraft, ExpenseOptions } from '../lib/expense-options';
import CustomExpenseCategories from './custom-expense-categories';

type CustomExpenseTargetProps = {
  id: string;
  draft: ExpenseDraft;
  errors: Record<string, string>;
  options: ExpenseOptions;
  newCategory?: ReactNode;
  onPick: (budgetId: string, categoryId: string) => void;
};

const CustomExpenseTarget = ({
  id,
  draft,
  errors,
  options,
  newCategory,
  onPick,
}: CustomExpenseTargetProps) => (
  <div className="flex min-w-0 flex-col gap-3">
    <CustomBudgetTiles
      id={`${id}-budget`}
      legend="Budget"
      value={draft.budgetId}
      error={errors.budgetId}
      budgets={options.budgets}
      onChange={(budgetId) => onPick(budgetId, '')}
    />
    <CustomExpenseCategories
      id={`${id}-category`}
      value={draft.categoryId}
      error={errors.categoryId}
      categories={options.categories.filter(({ budgetId }) => budgetId === draft.budgetId)}
      newCategory={newCategory}
      onPick={(categoryId) => onPick(draft.budgetId, categoryId)}
    />
  </div>
);

export default CustomExpenseTarget;
