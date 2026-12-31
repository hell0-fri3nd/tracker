'use client';

import { useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import CustomTextButton from '@/components/custom/custom-text-button';

import type { Budget } from '../schemas';
import CustomRenameBudgetForm from './custom-rename-budget-form';

type CustomRenameBudgetProps = {
  budgets: Budget[];
  budgetId: string;
};

const CustomRenameBudget = (props: CustomRenameBudgetProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <CustomTextButton onClick={() => setIsOpen(true)}>Rename</CustomTextButton>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="Rename budget">
        <CustomRenameBudgetForm {...props} onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomRenameBudget;
