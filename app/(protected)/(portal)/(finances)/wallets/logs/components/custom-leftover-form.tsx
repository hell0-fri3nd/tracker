'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomSwitchField from '@/components/custom/custom-switch-field';
import CustomWalletPicker, { type PickerWallet } from '@/components/custom/custom-wallet-picker';
import { formatPeso, moneySchema, subtractMoney, trimAmount } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import { moveLeftover } from '../actions';
import { moveLeftoverSchema } from '../schemas';
import CustomBelowZero from './custom-below-zero';

export type CustomLeftoverFormProps = {
  incomeId: string;
  left: string;
  wallets: (PickerWallet & { balance: string })[];
  fromWalletId: string;
  toWalletId: string;
  onDone: () => void;
};

const CustomLeftoverForm = ({
  incomeId,
  left,
  wallets,
  fromWalletId,
  toWalletId,
  onDone,
}: CustomLeftoverFormProps) => {
  const id = useId();
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: {
      incomeId,
      amount: trimAmount(left),
      fromWalletId,
      toWalletId,
      isEveryPayday: false,
    },
    schema: moveLeftoverSchema,
    action: moveLeftover,
    onSaved: ({ amount }) => {
      toast.success(`${formatPeso(amount)} moved to Savings`);
      onDone();
    },
  });
  const typed = moneySchema.safeParse(draft.amount);
  const from = wallets.find((wallet) => wallet.id === draft.fromWalletId);
  const fromAfter = subtractMoney(from?.balance ?? '0', typed.success ? typed.data : '0');

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomMoneyField
        id={`${id}-amount`}
        label="Amount"
        value={draft.amount}
        error={errors.amount}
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
      <CustomSwitchField
        id={`${id}-every`}
        label="Add this amount to Savings every payday"
        value={draft.isEveryPayday}
        onChange={(isEveryPayday) => change({ isEveryPayday })}
      />
      <CustomBelowZero walletName={from?.name} after={fromAfter} />
      <CustomSubmitButton label="Move to Savings" isPending={isPending} pendingLabel="Moving…" />
    </form>
  );
};

export default CustomLeftoverForm;
