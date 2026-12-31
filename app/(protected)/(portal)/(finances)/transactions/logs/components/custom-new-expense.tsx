'use client';

import { type ReactNode, useState } from 'react';
import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import { formatPeso } from '@/lib/money';
import { ROUTES } from '@/lib/routes';
import { useAddExpenseStore } from '@/stores/add-expense-store';

import { createExpense } from '../actions';
import { createExpenseDraft, type ExpenseDraft, type ExpenseOptions } from '../lib/expense-options';
import CustomExpenseForm from './custom-expense-form';

type CustomNewExpenseProps = {
  options: ExpenseOptions;
  newCategory: ReactNode;
};

const CustomNewExpense = ({ options, newCategory }: CustomNewExpenseProps) => {
  const router = useRouter();
  const setStoredBudget = useAddExpenseStore((state) => state.setBudgetId);
  const [savedCount, setSavedCount] = useState(0);

  const handleSaved = ({ name, amount }: ExpenseDraft) => {
    toast.success(`${name}, ${formatPeso(amount)} saved`);
    setStoredBudget('');
    setSavedCount((count) => count + 1);
    router.push(ROUTES.transactions);
  };

  return (
    <CustomExpenseForm
      key={savedCount}
      initial={createExpenseDraft(options, null)}
      options={options}
      action={createExpense}
      submitLabel="Save expense"
      newCategory={newCategory}
      hasUsualItems
      isPage
      onSaved={handleSaved}
    />
  );
};

export default CustomNewExpense;
