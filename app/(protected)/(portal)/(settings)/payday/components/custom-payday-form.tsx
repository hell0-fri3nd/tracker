'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import type { PaydaySetup } from '@/app/(protected)/(portal)/(finances)/income/interface';
import CustomDayField from '@/components/custom/custom-day-field';
import CustomDeductionsField from '@/components/custom/custom-deductions-field';
import CustomDialogActions from '@/components/custom/custom-dialog-actions';
import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTakeHome from '@/components/custom/custom-take-home';
import CustomWalletTiles from '@/components/custom/custom-wallet-tiles';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import { type DeductionDraft, sumDeductions } from '@/components/custom/deduction-drafts';
import { trimAmount } from '@/lib/money';
import { formatOrdinal } from '@/lib/paydays';
import { useDraftForm } from '@/lib/use-draft-form';

import { addPayday, editPayday } from '../actions';
import { formatPaydayDate, getNextPaydayDate } from '../lib/payday-date';
import { addPaydaySchema, editPaydaySchema } from '../schemas';

type CustomPaydayFormProps = {
  setup?: PaydaySetup;
  wallets: PickerWallet[];
  walletId: string;
  today: string;
  onDone: () => void;
};

const toDeductionDrafts = (setup?: PaydaySetup): DeductionDraft[] =>
  (setup?.deductions ?? []).map(({ id, name, amount }) => ({
    key: id,
    name,
    amount: trimAmount(amount),
  }));

const CustomPaydayForm = ({ setup, wallets, walletId, today, onDone }: CustomPaydayFormProps) => {
  const id = useId();
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: {
      id: setup?.id ?? '',
      day: setup ? String(setup.day) : '',
      amount: setup ? trimAmount(setup.amount) : '',
      walletId: setup?.walletId ?? walletId,
      deductions: toDeductionDrafts(setup),
    },
    schema: setup ? editPaydaySchema : addPaydaySchema,
    action: setup ? editPayday : addPayday,
    onSaved: ({ day }) => {
      const next = formatPaydayDate(getNextPaydayDate(today, Number(day)));
      toast.success(`Payday every ${formatOrdinal(Number(day))} saved`, {
        description: `Changes start on ${next}. Past paydays stay the same.`,
      });
      onDone();
    },
  });
  const day = Number(draft.day);
  const deducted = sumDeductions(draft.deductions);

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 sm:gap-4">
        <CustomDayField
          id={`${id}-day`}
          label="Payday"
          days={day > 0 ? [day] : []}
          error={errors.day}
          onSelect={(picked) => change({ day: String(picked) })}
        />
        <CustomMoneyField
          id={`${id}-amount`}
          label="Salary"
          hint="Your salary before deductions."
          value={draft.amount}
          error={errors.amount}
          onChange={(amount) => change({ amount })}
        />
      </div>
      <CustomWalletTiles
        id={`${id}-wallet`}
        legend="Which wallet gets your salary?"
        value={draft.walletId}
        wallets={wallets}
        error={errors.walletId}
        onChange={(picked) => change({ walletId: picked })}
      />
      <CustomDeductionsField
        id={`${id}-deduction`}
        deductions={draft.deductions}
        errors={errors}
        onChange={(deductions) => change({ deductions })}
      />
      <div className="flex flex-col gap-2">
        <CustomTakeHome salaryLabel="Salary" salary={draft.amount || '0'} deducted={deducted} />
        {day > 0 ? (
          <p className="text-sm text-muted-foreground">
            Changes start on your next payday, {formatPaydayDate(getNextPaydayDate(today, day))}.
            Past paydays stay the same.
          </p>
        ) : null}
      </div>
      <CustomDialogActions>
        <CustomSubmitButton label="Save payday" isPending={isPending} />
      </CustomDialogActions>
    </form>
  );
};

export default CustomPaydayForm;
