'use client';

import { useId, useState } from 'react';

import { toast } from 'sonner';

import CustomAmountInput from '@/components/custom/custom-amount-input';
import CustomChoiceChips from '@/components/custom/custom-choice-chips';
import CustomDateField from '@/components/custom/custom-date-field';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTextField from '@/components/custom/custom-text-field';
import { formatPeso } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import CustomWalletPicker, { type PickerWallet } from '../../components/custom-wallet-picker';
import { createIncome } from '../actions';
import { createIncomeSchema } from '../schemas';

const KINDS = ['Bonus', '13th month', '14th month', 'Other'] as const;

type CustomAddIncomeFormProps = {
  wallets: PickerWallet[];
  walletId: string;
  today: string;
  onDone: () => void;
};

const CustomAddIncomeForm = ({
  wallets,
  walletId,
  today,
  onDone,
}: CustomAddIncomeFormProps) => {
  const id = useId();
  const [kind, setKind] = useState<(typeof KINDS)[number]>('Bonus');
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: { name: 'Bonus', amount: '', walletId, receivedOn: today },
    schema: createIncomeSchema,
    action: createIncome,
    onSaved: ({ name, amount }) => {
      toast.success(`${name}, ${formatPeso(amount)} added`, {
        description: 'Next, assign this money to your budgets.',
      });
      onDone();
    },
  });

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomAmountInput
        id={`${id}-amount`}
        label="Amount in pesos"
        value={draft.amount}
        error={errors.amount}
        hasAutoFocus
        onChange={(amount) => change({ amount })}
      />
      <CustomChoiceChips
        id={`${id}-kind`}
        legend="Type of income"
        value={kind}
        options={KINDS.map((value) => ({ value, label: value }))}
        onChange={(value) => {
          setKind(value);
          change({ name: value === 'Other' ? '' : value });
        }}
      />
      {kind === 'Other' ? (
        <CustomTextField
          id={`${id}-name`}
          label="Name"
          value={draft.name}
          error={errors.name}
          maxLength={60}
          onChange={(name) => change({ name })}
        />
      ) : null}
      <CustomDateField
        id={`${id}-date`}
        label="Date"
        value={draft.receivedOn}
        error={errors.receivedOn}
        onChange={(receivedOn) => change({ receivedOn })}
      />
      <CustomWalletPicker
        id={`${id}-wallet`}
        legend="Paid into"
        value={draft.walletId}
        error={errors.walletId}
        wallets={wallets}
        onChange={(nextWalletId) => change({ walletId: nextWalletId })}
      />
      <CustomSubmitButton label="Add other income" isPending={isPending} />
    </form>
  );
};

export default CustomAddIncomeForm;
