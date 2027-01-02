'use client';

import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import CustomDialog from '@/components/custom/custom-dialog';
import { formatPeso } from '@/lib/money';
import { useOnBack } from '@/lib/use-on-back';
import { useAddExpenseStore } from '@/stores/add-expense-store';

import { addExpense } from '../actions';
import { createExpenseDraft, type ExpenseDraft, type ExpenseOptions } from '../lib/expense-options';
import CustomExpenseForm from './custom-expense-form';

type CustomExpenseModalProps = {
  options: ExpenseOptions;
};

const CustomExpenseModal = ({ options }: CustomExpenseModalProps) => {
  const router = useRouter();
  const isOpen = useAddExpenseStore((state) => state.isOpen);
  const target = useAddExpenseStore((state) => state.target);
  const openCount = useAddExpenseStore((state) => state.openCount);
  const close = useAddExpenseStore((state) => state.close);

  useOnBack(close);

  // Reads the store, not the render's isOpen: a save resolves after an await,
  // and by then the value captured at render time can be stale.
  const handleClose = () => {
    if (!useAddExpenseStore.getState().isOpen) return;
    close();
    // The opener pushed one history entry so the phone Back button closes the
    // dialog; step off it now that the dialog is closed.
    router.back();
  };

  const handleSaved = ({ name, amount }: ExpenseDraft) => {
    handleClose();
    toast.success(`${name}, ${formatPeso(amount)} saved`);
  };

  return (
    <CustomDialog open={isOpen} onOpenChange={handleClose} title="Add expense" isFullScreenOnPhone>
      <CustomExpenseForm
        key={openCount}
        initial={createExpenseDraft(options, target)}
        options={options}
        action={addExpense}
        submitLabel="Save expense"
        hasUsualItems
        onSaved={handleSaved}
      />
    </CustomDialog>
  );
};

export default CustomExpenseModal;
