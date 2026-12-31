'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomAmountInput from '@/components/custom/custom-amount-input';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import { formatPeso, moneySchema, subtractMoney } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import CustomBelowZero from '../../components/custom-below-zero';
import CustomWalletPicker, { type PickerWallet } from '../../components/custom-wallet-picker';
import { createTransfer } from '../actions';
import { createTransferSchema } from '../schemas';

export type CustomTransferFormProps = {
  title: string;
  hint?: string;
  wallets: (PickerWallet & { balance: string })[];
  fromWalletId: string;
  toWalletId: string;
  budgetId?: string;
  categoryId?: string;
  today: string;
  onDone: () => void;
};

const CustomTransferForm = ({
  title,
  hint,
  wallets,
  fromWalletId,
  toWalletId,
  budgetId = '',
  categoryId = '',
  today,
  onDone,
}: CustomTransferFormProps) => {
  const id = useId();
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: { amount: '', fromWalletId, toWalletId, budgetId, categoryId, datedOn: today },
    schema: createTransferSchema,
    action: createTransfer,
    onSaved: ({ amount }) => {
      toast.success(`${formatPeso(amount)} transferred`);
      onDone();
    },
  });
  const typed = moneySchema.safeParse(draft.amount);
  const from = wallets.find((wallet) => wallet.id === draft.fromWalletId);
  const fromAfter = subtractMoney(from?.balance ?? '0', typed.success ? typed.data : '0');

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomAmountInput
        id={`${id}-amount`}
        label="Amount in pesos"
        value={draft.amount}
        error={errors.amount}
        hint={hint}
        hasAutoFocus
        onChange={(amount) => change({ amount })}
      />
      <CustomWalletPicker
        id={`${id}-from`}
        legend="From"
        value={draft.fromWalletId}
        error={errors.fromWalletId}
        wallets={wallets}
        onChange={(value) => change({ fromWalletId: value })}
      />
      <CustomWalletPicker
        id={`${id}-to`}
        legend="To"
        value={draft.toWalletId}
        error={errors.toWalletId}
        wallets={wallets}
        onChange={(value) => change({ toWalletId: value })}
      />
      <CustomBelowZero walletName={from?.name} after={fromAfter} />
      <CustomSubmitButton label={title} isPending={isPending} />
    </form>
  );
};

export default CustomTransferForm;
