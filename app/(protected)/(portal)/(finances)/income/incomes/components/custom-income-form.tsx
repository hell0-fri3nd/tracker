'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomDialogActions from '@/components/custom/custom-dialog-actions';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import { formatDay } from '@/lib/dates';
import { useDraftForm } from '@/lib/use-draft-form';

import { updateIncome } from '../actions';
import { toIncomeDraft } from '../lib/income-draft';
import { type Payday, updateIncomeSchema } from '../schemas';
import CustomIncomeFields from './custom-income-fields';

type CustomIncomeFormProps = {
  payday: Payday;
  wallets: PickerWallet[];
  onDone: () => void;
};

const CustomIncomeForm = ({ payday, wallets, onDone }: CustomIncomeFormProps) => {
  const id = useId();
  const isSalary = payday.day !== null;
  const title = isSalary ? `${formatDay(payday.receivedOn)} salary` : payday.name;
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: { ...toIncomeDraft(payday), day: null },
    schema: updateIncomeSchema,
    action: updateIncome,
    onSaved: () => {
      toast.success(`${title} saved`);
      onDone();
    },
  });

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      {payday.isDefault ? (
        <p className="text-sm text-muted-foreground">
          Changes this payday and the next ones. Earlier paydays stay the same.
        </p>
      ) : null}
      <CustomIncomeFields
        id={id}
        draft={draft}
        errors={errors}
        wallets={wallets}
        amountLabel={isSalary ? 'Salary' : 'Amount received'}
        walletLegend={isSalary ? 'Which wallet gets your salary?' : 'Which wallet gets this money?'}
        onChange={change}
      />
      <CustomDialogActions>
        <CustomSubmitButton label={isSalary ? 'Save salary' : 'Save income'} isPending={isPending} />
      </CustomDialogActions>
    </form>
  );
};

export default CustomIncomeForm;
