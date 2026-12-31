'use client';

import { useRef } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type CustomConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  isPending?: boolean;
  pendingLabel?: string;
};

const LABEL_CLASSES = 'col-start-1 row-start-1';

const CustomConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  isPending,
  pendingLabel = 'Deleting…',
}: CustomConfirmDialogProps) => {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const isControlled = isPending !== undefined;
  const isBusy = isPending === true;

  const handleConfirm = () => {
    onConfirm();
    if (!isControlled) onOpenChange(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (isBusy) return;
    onOpenChange(isOpen);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange} disablePointerDismissal={isBusy}>
      <AlertDialogContent initialFocus={cancelRef}>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-semibold wrap-anywhere">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-base">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            ref={cancelRef}
            disabled={isBusy}
            className="min-h-12 border-input px-4 text-base"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isBusy}
            className="min-h-12 px-4 text-base"
            onClick={handleConfirm}
          >
            <span className="grid">
              <span aria-hidden={isBusy} className={isBusy ? `invisible ${LABEL_CLASSES}` : LABEL_CLASSES}>
                {confirmLabel}
              </span>
              <span aria-hidden={!isBusy} className={isBusy ? LABEL_CLASSES : `invisible ${LABEL_CLASSES}`}>
                {pendingLabel}
              </span>
            </span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CustomConfirmDialog;
