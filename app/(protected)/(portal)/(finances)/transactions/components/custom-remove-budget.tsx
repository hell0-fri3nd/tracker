'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import CustomConfirmDialog from '@/components/custom/custom-confirm-dialog';
import CustomTextButton from '@/components/custom/custom-text-button';
import type { Action } from '@/lib/action-result';
import { TRANSACTION_VIEWS } from '@/lib/routes';
import { useRunAction } from '@/lib/use-run-action';

type CustomRemoveBudgetProps = {
  id: string;
  name: string;
  action: Action;
};

const CustomRemoveBudget = ({ id, name, action }: CustomRemoveBudgetProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isPending, run } = useRunAction();
  const router = useRouter();

  const handleRemove = () => {
    run(action, { id }, () => {
      toast.info(`${name} removed`);
      router.replace(TRANSACTION_VIEWS.budgets);
    });
  };

  return (
    <>
      <CustomTextButton
        className="text-destructive"
        disabled={isPending}
        onClick={() => setIsOpen(true)}
      >
        Remove
      </CustomTextButton>
      <CustomConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={`Remove ${name}?`}
        description="Its share of your take-home pay becomes unassigned."
        confirmLabel="Remove budget"
        onConfirm={handleRemove}
      />
    </>
  );
};

export default CustomRemoveBudget;
