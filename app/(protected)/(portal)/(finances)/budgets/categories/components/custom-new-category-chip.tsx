'use client';

import { useState } from 'react';

import { Plus } from 'lucide-react';
import { toast } from 'sonner';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';
import type { IconName } from '@/lib/icon-names';
import { useAddExpenseStore } from '@/stores/add-expense-store';

import { createCategory } from '../actions';
import { createCategoryDraft } from '../lib/category-draft';
import CustomCategoryForm from './custom-category-form';

type CustomNewCategoryChipProps = {
  budgets: { id: string; name: string; icon?: IconName }[];
  defaultBudgetId: string;
};

const CustomNewCategoryChip = ({ budgets, defaultBudgetId }: CustomNewCategoryChipProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const budgetId = useAddExpenseStore((state) => state.budgetId) || defaultBudgetId;

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className="min-h-12 gap-2 rounded-xl px-2.5 text-base font-normal text-muted-foreground"
        onClick={() => setIsOpen(true)}
      >
        <Plus aria-hidden="true" className="size-5" />
        New category
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="New category">
        <CustomCategoryForm
          initial={createCategoryDraft(budgetId)}
          budgets={budgets}
          action={createCategory}
          submitLabel="Save category"
          onSaved={({ name }) => {
            toast.success(`${name} added`, { description: 'You can now choose this category.' });
            setIsOpen(false);
          }}
        />
      </CustomDialog>
    </>
  );
};

export default CustomNewCategoryChip;
