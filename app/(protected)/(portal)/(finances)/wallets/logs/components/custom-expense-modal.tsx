'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import CustomDialog from '@/components/custom/custom-dialog';
import { formatPeso } from '@/lib/money';
import { useOnBack } from '@/lib/use-on-back';
import { useAddExpenseStore } from '@/stores/add-expense-store';

import { createExpense } from '../actions';
import { createExpenseDraft, type ExpenseDraft, type ExpenseOptions } from '../lib/expense-options';
import CustomExpenseForm from './custom-expense-form';

type CustomExpenseModalProps = {
  options: ExpenseOptions;
  newCategory: ReactNode;
};

const CustomExpenseModal = ({ options, newCategory }: CustomExpenseModalProps) => {
  const router = useRouter();
  const isOpen = useAddExpenseStore((state) => state.isOpen);
  const target = useAddExpenseStore((state) => state.target);
  const close = useAddExpenseStore((state) => state.close);

  useOnBack(close);

  const handleClose = () => {
    if (!isOpen) return;
    close();
    router.back();
  };

  const handleSaved = ({ name, amount }: ExpenseDraft) => {
    toast.success(`${name}, ${formatPeso(amount)} saved`);
    handleClose();
  };

  return (
    <CustomDialog open={isOpen} onOpenChange={handleClose} title="Add expense" isFullScreenOnPhone>
      <CustomExpenseForm
        initial={createExpenseDraft(options, target)}
        options={options}
        action={createExpense}
        submitLabel="Save expense"
        newCategory={newCategory}
        hasUsualItems
        onSaved={handleSaved}
      />
    </CustomDialog>
  );
};

export default CustomExpenseModal;
