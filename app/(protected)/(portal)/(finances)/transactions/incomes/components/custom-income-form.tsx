'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomSubmitButton from '@/components/custom/custom-submit-button';
import { useDraftForm } from '@/lib/use-draft-form';

import { updateIncome } from '../actions';
import { toIncomeDraft } from '../lib/income-draft';
import type { WalletOption } from '../lib/wallet-option';
import { type Payday, updateIncomeSchema } from '../schemas';
import CustomDayField from './custom-day-field';
import CustomIncomeFields from './custom-income-fields';

type CustomIncomeFormProps = {
  payday: Payday;
  wallets: WalletOption[];
  onDone: () => void;
};

const CustomIncomeForm = ({ payday, wallets, onDone }: CustomIncomeFormProps) => {
  const id = useId();
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: toIncomeDraft(payday),
    schema: updateIncomeSchema,
    action: updateIncome,
    onSaved: () => {
      toast.success(`${payday.name} saved`, {
        description: payday.isDefault ? 'Future paydays will use these details too.' : undefined,
      });
      onDone();
    },
  });

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <CustomIncomeFields
        id={id}
        draft={draft}
        errors={errors}
        wallets={wallets}
        amountLabel={payday.day === null ? 'Amount received' : 'Your salary'}
        dayField={
          draft.day === null ? null : (
            <CustomDayField
              id={`${id}-day`}
              label="Your payday"
              days={[Number(draft.day)]}
              error={errors.day}
              onSelect={(day) => change({ day: String(day) })}
            />
          )
        }
        onChange={change}
      />
      {payday.isDefault ? (
        <p className="text-sm text-muted-foreground">
          Future paydays will use these details too. Past paydays stay the same.
        </p>
      ) : null}
      <div className="sticky -bottom-6 -mb-6 bg-background pt-2 pb-6 ring-2 ring-background">
        <CustomSubmitButton
          label={payday.day === null ? 'Save income' : 'Save salary'}
          isPending={isPending}
        />
      </div>
    </form>
  );
};

export default CustomIncomeForm;
