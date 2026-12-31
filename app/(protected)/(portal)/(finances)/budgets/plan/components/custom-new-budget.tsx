'use client';

import { useState } from 'react';

import { Plus } from 'lucide-react';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';

import CustomNewBudgetForm from './custom-new-budget-form';

const CustomNewBudget = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="min-h-12 shrink-0 self-start border-input px-4 text-base"
        onClick={() => setIsOpen(true)}
      >
        <Plus aria-hidden="true" className="size-5" />
        Add budget
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="New budget">
        <CustomNewBudgetForm onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomNewBudget;
