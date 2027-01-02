'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomDateField from '@/components/custom/custom-date-field';
import CustomDayField from '@/components/custom/custom-day-field';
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
  const isSalary = payday.isDefault;
  const isMonthlyExtra = !payday.isDefault && payday.day !== null;
  const title = isSalary ? `${formatDay(payday.receivedOn)} salary` : payday.name;
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    // Here is the date this one came in, which can miss its day by a few, such as
    // the 9th for the 10th. A monthly income, such as a rice allowance, also keeps its
    // monthly day here; a salary's monthly day stays in settings › payday.
    initial: {
      ...toIncomeDraft(payday),
      day: isMonthlyExtra ? String(payday.day) : null,
      receivedOn: payday.receivedOn,
    },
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
        dayField={
          <CustomDateField
            id={`${id}-date`}
            label="Date received"
            value={draft.receivedOn}
            error={errors.receivedOn}
            onChange={(nextDate) => change({ receivedOn: nextDate })}
          />
        }
        sameSalary={
          draft.day === null ? undefined : (
            <CustomDayField
              id={`${id}-day`}
              label="Every month on"
              days={Number(draft.day) > 0 ? [Number(draft.day)] : []}
              error={errors.day}
              onSelect={(picked) => change({ day: String(picked) })}
            />
          )
        }
        onChange={change}
      />
      <CustomDialogActions>
        <CustomSubmitButton label={isSalary ? 'Save salary' : 'Save income'} isPending={isPending} />
      </CustomDialogActions>
    </form>
  );
};

export default CustomIncomeForm;
