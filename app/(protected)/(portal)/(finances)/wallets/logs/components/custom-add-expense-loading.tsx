'use client';

import { useRouter } from 'next/navigation';

import CustomDialog from '@/components/custom/custom-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useOnBack } from '@/lib/use-on-back';
import { useAddExpenseStore } from '@/stores/add-expense-store';

const CustomAddExpenseLoading = () => {
  const router = useRouter();
  const isOpen = useAddExpenseStore((state) => state.isOpen);
  const close = useAddExpenseStore((state) => state.close);

  useOnBack(close);

  const handleClose = () => {
    if (!useAddExpenseStore.getState().isOpen) return;
    close();
    router.back();
  };

  return (
    <CustomDialog open={isOpen} onOpenChange={handleClose} title="Add expense" isFullScreenOnPhone>
      <div
        role="status"
        aria-label="Loading"
        className="flex flex-col gap-5 motion-reduce:[&_[data-slot=skeleton]]:animate-none"
      >
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-12 rounded-xl" />
        <Skeleton className="h-12 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    </CustomDialog>
  );
};

export default CustomAddExpenseLoading;
