'use client';

import { type ReactNode, useState } from 'react';

import { Pencil } from 'lucide-react';
import { toast } from 'sonner';

import CustomCategoryForm from '@/app/(protected)/(portal)/(finances)/budgets/categories/components/custom-category-form';
import type { CategoryDraft } from '@/app/(protected)/(portal)/(finances)/budgets/categories/lib/category-draft';
import CustomConfirmDialog from '@/components/custom/custom-confirm-dialog';
import CustomDialog from '@/components/custom/custom-dialog';
import { ICON_BUTTON_CLASSES } from '@/components/custom/icon-button-classes';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { IconName } from '@/lib/icon-names';
import { useRunAction } from '@/lib/use-run-action';
import { cn } from '@/lib/utils';

import { removeCategory, updateCategory } from '../cutoffs/actions';

type CustomCategoryEditorProps = {
  initial: CategoryDraft;
  budgets: { id: string; name: string; icon?: IconName }[];
  hasLogs: boolean;
  children?: ReactNode;
};

const CustomCategoryEditor = ({
  initial,
  budgets,
  hasLogs,
  children,
}: CustomCategoryEditorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const { isPending, run } = useRunAction();
  const title = `Edit ${initial.name}`;

  const handleDeleteClick = () => {
    if (hasLogs) {
      toast.info('This category has transactions, so it cannot be deleted. You can rename it.');
      return;
    }
    setIsConfirming(true);
  };

  const handleDelete = () => {
    run(removeCategory, { id: initial.id }, () => {
      toast.info(`${initial.name} deleted`);
      setIsOpen(false);
    });
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              aria-label={title}
              className={ICON_BUTTON_CLASSES}
              onClick={() => setIsOpen(true)}
            />
          }
        >
          <Pencil aria-hidden="true" className="size-6" />
        </TooltipTrigger>
        <TooltipContent>{title}</TooltipContent>
      </Tooltip>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title={title}>
        <div className="flex flex-col gap-5">
          {children}
          <CustomCategoryForm
            initial={initial}
            budgets={budgets}
            action={updateCategory}
            submitLabel="Save changes"
            secondaryAction={
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                aria-disabled={hasLogs || undefined}
                className={cn(
                  'min-h-12 border-input px-4 text-base',
                  hasLogs ? 'text-muted-foreground' : 'text-destructive hover:text-destructive',
                )}
                onClick={handleDeleteClick}
              >
                {isPending ? 'Deleting…' : 'Delete'}
              </Button>
            }
            onSaved={({ name }) => {
              toast.success(`${name} updated`);
              setIsOpen(false);
            }}
          />
        </div>
      </CustomDialog>
      <CustomConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Delete ${initial.name}?`}
        description="This category has no transactions, so no expense is lost."
        confirmLabel="Delete category"
        onConfirm={handleDelete}
      />
    </>
  );
};

export default CustomCategoryEditor;
