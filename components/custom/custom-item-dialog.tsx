'use client';

import { type ReactNode, useState } from 'react';

import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import type { Action } from '@/lib/action-result';
import { useRunAction } from '@/lib/use-run-action';
import { cn } from '@/lib/utils';

import CustomConfirmDialog from './custom-confirm-dialog';
import CustomDialog from './custom-dialog';

type ItemFormSlots = {
  action: Action;
  secondaryAction: ReactNode;
  onSaved: (name: string) => void;
};

type CustomItemDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: string;
  name: string;
  noun: string;
  hasLogs: boolean;
  progress?: ReactNode;
  updateAction: Action;
  removeAction: Action;
  renderForm: (slots: ItemFormSlots) => ReactNode;
};

const CustomItemDialog = ({
  open,
  onOpenChange,
  id,
  name,
  noun,
  hasLogs,
  progress,
  updateAction,
  removeAction,
  renderForm,
}: CustomItemDialogProps) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const { isPending, run } = useRunAction();

  const handleDeleteClick = () => {
    if (hasLogs) {
      toast.info(`${name} has transactions, so it cannot be deleted. You can rename it.`);
      return;
    }
    setIsConfirming(true);
  };

  const handleDelete = () => {
    run(removeAction, { id }, () => {
      toast.info(`${name} deleted`);
      onOpenChange(false);
    });
  };

  const deleteButton = (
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
  );

  return (
    <>
      <CustomDialog open={open} onOpenChange={onOpenChange} title={`Edit ${name}`}>
        <div className="flex flex-col gap-5">
          {progress}
          {renderForm({
            action: updateAction,
            secondaryAction: deleteButton,
            onSaved: (savedName) => {
              toast.success(`${savedName} updated`);
              onOpenChange(false);
            },
          })}
        </div>
      </CustomDialog>
      <CustomConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Delete ${name}?`}
        description={`${name} has no transactions, so no expense is lost.`}
        confirmLabel={`Delete ${noun}`}
        onConfirm={handleDelete}
      />
    </>
  );
};

export default CustomItemDialog;
