'use client';

import { useState } from 'react';

import { Plus } from 'lucide-react';
import { toast } from 'sonner';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';
import type { IconName } from '@/lib/icon-names';

import { createCategory } from '../actions';
import { createCategoryDraft } from '../lib/category-draft';
import type { CategoryKind } from '../schemas';
import CustomCategoryForm from './custom-category-form';

type CustomNewCategoryButtonProps = {
  budgetId: string;
  budgets: { id: string; name: string; icon?: IconName }[];
  kind?: CategoryKind;
  label?: string;
};

const CustomNewCategoryButton = ({
  budgetId,
  budgets,
  kind = 'regular',
  label = 'Add category',
}: CustomNewCategoryButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="min-h-12 border-input px-4 text-base"
        onClick={() => setIsOpen(true)}
      >
        <Plus aria-hidden="true" className="size-5" />
        {label}
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="New category">
        <CustomCategoryForm
          initial={createCategoryDraft(budgetId, kind)}
          budgets={budgets}
          action={createCategory}
          submitLabel="Save category"
          onSaved={({ name }) => {
            toast.success(`${name} added`);
            setIsOpen(false);
          }}
        />
      </CustomDialog>
    </>
  );
};

export default CustomNewCategoryButton;
