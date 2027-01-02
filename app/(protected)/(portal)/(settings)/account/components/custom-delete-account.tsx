'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import CustomConfirmDialog from '@/components/custom/custom-confirm-dialog';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { ACTION_ERROR_TOAST, callAction } from '@/lib/action-result';
import { ROUTES } from '@/lib/routes';

import { deleteAccount } from '../actions';

type CustomDeleteAccountProps = {
  summary: string;
};

const CustomDeleteAccount = ({ summary }: CustomDeleteAccountProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleConfirm = () =>
    startTransition(async () => {
      const result = await callAction(deleteAccount, { isConfirmed: true });
      if (!result.ok) {
        toast.error('Your account was not deleted', {
          id: ACTION_ERROR_TOAST,
          description: result.error,
          duration: Infinity,
        });
        return;
      }
      toast.dismiss(ACTION_ERROR_TOAST);
      setIsOpen(false);
      toast.success('Account deleted', {
        description: 'All your data was removed and you are signed out.',
      });
      router.replace(ROUTES.signIn);
      router.refresh();
    });

  return (
    <CustomSection title="Delete account">
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-4">
        <p className="text-base">
          Deleting your account clears your data, {summary}, then removes your Google sign-in and every session. You cannot undo it.
        </p>
        <Button
          type="button"
          variant="destructive"
          className="min-h-12 w-full px-4 text-base sm:w-auto sm:self-end"
          onClick={() => setIsOpen(true)}
        >
          Delete account
        </Button>
      </div>
      <CustomConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Delete your Tracker account?"
        description="Your data is cleared, then your sign-in and every session are removed from Tracker. You cannot undo this."
        confirmLabel="Delete account"
        pendingLabel="Deleting…"
        isPending={isPending}
        onConfirm={handleConfirm}
      />
    </CustomSection>
  );
};

export default CustomDeleteAccount;
