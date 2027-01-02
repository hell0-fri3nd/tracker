'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import CustomConfirmDialog from '@/components/custom/custom-confirm-dialog';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { ACTION_ERROR_TOAST, callAction } from '@/lib/action-result';
import { ROUTES } from '@/lib/routes';

import { clearData } from '../actions';

type CustomClearDataProps = {
  summary: string;
};

// Clear data removes the finances only; Delete account does the same, then
// removes the sign-in and its sessions. With the budget split gone, the
// onboarding gate takes the user through setup again.
const CustomClearData = ({ summary }: CustomClearDataProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleConfirm = () =>
    startTransition(async () => {
      const result = await callAction(clearData, { isConfirmed: true });
      if (!result.ok) {
        toast.error('Your data was not cleared', {
          id: ACTION_ERROR_TOAST,
          description: result.error,
          duration: Infinity,
        });
        return;
      }
      toast.dismiss(ACTION_ERROR_TOAST);
      setIsOpen(false);
      toast.success('Data cleared', {
        description: 'Set up your wallets and payday to start again.',
      });
      router.replace(ROUTES.onboarding);
      router.refresh();
    });

  return (
    <CustomSection title="Clear data">
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-4">
        <p className="text-base">
          Clearing your data removes your finances: {summary}. Your sign-in stays, and you set up
          Tracker again. You cannot undo it.
        </p>
        <Button
          type="button"
          variant="destructive"
          className="min-h-12 w-full px-4 text-base sm:w-auto sm:self-end"
          onClick={() => setIsOpen(true)}
        >
          Clear data
        </Button>
      </div>
      <CustomConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Clear all your Tracker data?"
        description="Your wallets, paydays, budgets, categories, goals, debts and every transaction are deleted. Your sign-in stays, and you set up Tracker again. You cannot undo this."
        confirmLabel="Clear data"
        pendingLabel="Clearing…"
        isPending={isPending}
        onConfirm={handleConfirm}
      />
    </CustomSection>
  );
};

export default CustomClearData;
