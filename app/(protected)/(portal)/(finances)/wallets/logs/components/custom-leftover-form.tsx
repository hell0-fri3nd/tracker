'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomSwitchField from '@/components/custom/custom-switch-field';
import { formatPeso, padAmount } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import { moveLeftover } from '../actions';
import { moveLeftoverSchema } from '../schemas';

export type CustomLeftoverFormProps = {
  incomeId: string;
  left: string;
  onDone: () => void;
};

const CustomLeftoverForm = ({ incomeId, left, onDone }: CustomLeftoverFormProps) => {
  const id = useId();
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: { incomeId, amount: padAmount(left), isEveryPayday: false },
    schema: moveLeftoverSchema,
    action: moveLeftover,
    onSaved: ({ amount }) => {
      toast.success(`${formatPeso(amount)} moved to Savings`);
      onDone();
    },
  });

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomMoneyField
        id={`${id}-amount`}
        label="Amount"
        value={draft.amount}
        error={errors.amount}
        onChange={(amount) => change({ amount })}
      />
      <CustomSwitchField
        id={`${id}-every`}
        label="Add this amount to Savings every payday"
        value={draft.isEveryPayday}
        onChange={(isEveryPayday) => change({ isEveryPayday })}
      />
      <CustomSubmitButton label="Move to Savings" isPending={isPending} pendingLabel="Moving…" />
    </form>
  );
};

export default CustomLeftoverForm;
