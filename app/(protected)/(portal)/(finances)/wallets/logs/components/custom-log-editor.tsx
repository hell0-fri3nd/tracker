'use client';

import { useState } from 'react';

import { toast } from 'sonner';

import CustomConfirmDialog from '@/components/custom/custom-confirm-dialog';
import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';
import { formatLongDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';
import { useRunAction } from '@/lib/use-run-action';

import { createExpense, removeLog, updateExpense } from '../actions';
import { type ExpenseOptions, toExpenseDraft } from '../lib/expense-options';
import type { LogEntry } from '../schemas';
import CustomExpenseForm from './custom-expense-form';

type CustomLogEditorProps = {
  log: LogEntry;
  options: ExpenseOptions;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (date: string) => void;
};

const CustomLogEditor = ({ log, options, isOpen, onClose, onSaved }: CustomLogEditorProps) => {
  const { isPending, run } = useRunAction();
  const [isConfirming, setIsConfirming] = useState(false);
  const isTransfer = log.kind === 'transfer';
  const deleteLabel = isTransfer ? 'Delete transfer' : 'Delete transaction';

  const handleUndo = () => {
    run(createExpense, toExpenseDraft(log), () =>
      toast.success('Transaction is back', { description: log.name }),
    );
  };

  const handleDelete = () => {
    run(removeLog, { id: log.id }, () => {
      toast.info(isTransfer ? 'Transfer deleted' : 'Transaction deleted', {
        description: `${log.name}, ${formatPeso(log.amount)}`,
        action: isTransfer ? undefined : { label: 'Undo', onClick: handleUndo },
      });
      onClose();
    });
  };

  return (
    <CustomDialog
      open={isOpen}
      onOpenChange={onClose}
      title={isTransfer ? log.name : `Edit ${log.name}`}
      isFullScreenOnPhone={!isTransfer}
    >
      <div className="flex min-h-full flex-col gap-6">
        {isTransfer ? (
          <div className="flex flex-col gap-2">
            <p className="text-total font-medium tabular-nums wrap-anywhere md:text-display">{formatPeso(log.amount)}</p>
            <p className="text-base text-muted-foreground">
              Transferred from {log.walletName} to {log.toWalletName} on {formatLongDay(log.datedOn)}.
            </p>
          </div>
        ) : (
          <CustomExpenseForm
            initial={toExpenseDraft(log)}
            options={options}
            action={updateExpense}
            submitLabel="Save transaction"
            onSaved={({ name, datedOn }) => {
              toast.success('Transaction saved', { description: name });
              onSaved(datedOn);
              onClose();
            }}
          />
        )}
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          className="mt-auto min-h-12 self-start border-input px-4 text-base"
          onClick={() => (isTransfer ? setIsConfirming(true) : handleDelete())}
        >
          {isPending ? 'Deleting…' : deleteLabel}
        </Button>
      </div>
      <CustomConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Delete ${log.name}?`}
        description={`${formatPeso(log.amount)} goes back from ${log.toWalletName} to ${log.walletName}.`}
        confirmLabel={deleteLabel}
        onConfirm={handleDelete}
      />
    </CustomDialog>
  );
};

export default CustomLogEditor;
