'use client';

import { useState } from 'react';

import { toast } from 'sonner';

import CustomConfirmDialog from '@/components/custom/custom-confirm-dialog';
import CustomTextButton from '@/components/custom/custom-text-button';
import { useRunAction } from '@/lib/use-run-action';

import { updatePlan } from '../actions';
import { toPlanDraft } from '../lib/plan-draft';
import type { Budget } from '../schemas';

type CustomZeroBudgetProps = {
  budgets: Budget[];
  budgetId: string;
  name: string;
};

const CustomZeroBudget = ({ budgets, budgetId, name }: CustomZeroBudgetProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isPending, run } = useRunAction();

  const handleConfirm = () => {
    const rows = toPlanDraft(budgets).map((row) =>
      row.id === budgetId ? { ...row, percent: '0', isTyped: false } : row,
    );
    run(updatePlan, { budgets: rows }, () =>
      toast.success(`${name} will be 0% from the next payday`),
    );
  };

  return (
    <>
      <CustomTextButton disabled={isPending} onClick={() => setIsOpen(true)}>
        {isPending ? 'Setting to 0%…' : 'Set to 0%'}
      </CustomTextButton>
      <CustomConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={`Set ${name} to 0%?`}
        description="This budget has transactions or categories, so it cannot be removed. At 0%, it gets no money from the next payday."
        confirmLabel="Set to 0%"
        onConfirm={handleConfirm}
      />
    </>
  );
};

export default CustomZeroBudget;
