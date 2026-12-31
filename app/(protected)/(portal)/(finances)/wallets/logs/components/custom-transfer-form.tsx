'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomAmountInput from '@/components/custom/custom-amount-input';
import CustomMoreDetails from '@/components/custom/custom-more-details';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTextField from '@/components/custom/custom-text-field';
import CustomWalletPicker, { type PickerWallet } from '@/components/custom/custom-wallet-picker';
import { formatPeso, moneySchema, subtractMoney } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import { createTransfer } from '../actions';
import { createTransferSchema } from '../schemas';
import CustomBelowZero from './custom-below-zero';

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
    initial: {
      amount: '',
      fromWalletId,
      toWalletId,
      budgetId,
      categoryId,
      description: '',
      datedOn: today,
    },
    schema: createTransferSchema,
    action: createTransfer,
    onSaved: (saved) => {
      const nameOf = (walletId: string) => wallets.find((wallet) => wallet.id === walletId)?.name;
      const amount = formatPeso(saved.amount);
      toast.success(
        `${amount} transferred from ${nameOf(saved.fromWalletId)} to ${nameOf(saved.toWalletId)}`,
      );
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
      <CustomMoreDetails label="Note" preview={draft.description} hasError={Boolean(errors.description)}>
        <CustomTextField
          id={`${id}-note`}
          label="Note (optional)"
          value={draft.description}
          error={errors.description}
          maxLength={200}
          onChange={(description) => change({ description })}
        />
      </CustomMoreDetails>
      <CustomSubmitButton label={title} isPending={isPending} pendingLabel="Transferring…" />
    </form>
  );
};

export default CustomTransferForm;
