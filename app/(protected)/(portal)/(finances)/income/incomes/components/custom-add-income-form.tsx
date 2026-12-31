'use client';

import { useId, useState } from 'react';

import { toast } from 'sonner';

import CustomAmountInput from '@/components/custom/custom-amount-input';
import CustomChoiceChips from '@/components/custom/custom-choice-chips';
import CustomDateField from '@/components/custom/custom-date-field';
import CustomDeductionsField from '@/components/custom/custom-deductions-field';
import CustomDialogActions from '@/components/custom/custom-dialog-actions';
import CustomMoreDetails from '@/components/custom/custom-more-details';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTextField from '@/components/custom/custom-text-field';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import CustomWalletTiles from '@/components/custom/custom-wallet-tiles';
import { type DeductionDraft, sumDeductions } from '@/components/custom/deduction-drafts';
import { dayOfMonthOf } from '@/lib/dates';
import { compareMoney, formatPeso } from '@/lib/money';
import { formatOrdinal } from '@/lib/paydays';
import { useDraftForm } from '@/lib/use-draft-form';

import { createIncome } from '../actions';
import { createIncomeSchema } from '../schemas';
import CustomIncomeRepeat from './custom-income-repeat';

const NO_DEDUCTIONS: DeductionDraft[] = [];

const toMonthlyWords = (date: string): string =>
  `Every month on the ${formatOrdinal(dayOfMonthOf(date))}`;

const getDateHint = (receivedOn: string, today: string, isMonthly: boolean): string | undefined => {
  if (isMonthly && /^\d{4}-\d{2}-\d{2}$/.test(receivedOn)) {
    return `${toMonthlyWords(receivedOn)}. Split into your budgets each time.`;
  }
  if (isMonthly) return undefined;
  return receivedOn > today ? 'A later date shows as Upcoming.' : undefined;
};

const KINDS = ['Bonus', '13th month', '14th month', 'Side job', 'Other'] as const;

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
    initial: {
      name: 'Bonus',
      amount: '',
      walletId,
      receivedOn: today,
      isMonthly: false,
      deductions: NO_DEDUCTIONS,
    },
    schema: createIncomeSchema,
    action: createIncome,
    onSaved: ({ name, amount, receivedOn, isMonthly }) => {
      toast.success(`${name}, ${formatPeso(amount)} added`, {
        description: isMonthly
          ? `${toMonthlyWords(receivedOn)}, split into your budgets.`
          : 'Split into your budgets.',
      });
      onDone();
    },
  });

  const deducted = sumDeductions(draft.deductions);
  const hasDeductionError = Object.keys(errors).some((path) => path.startsWith('deductions'));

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
      <CustomIncomeRepeat
        id={`${id}-repeat`}
        isMonthly={draft.isMonthly}
        onChange={(isMonthly) => change({ isMonthly })}
      />
      <CustomWalletTiles
        id={`${id}-wallet`}
        legend="Which wallet gets this money?"
        value={draft.walletId}
        error={errors.walletId}
        wallets={wallets}
        onChange={(nextWalletId) => change({ walletId: nextWalletId })}
      />
      <CustomDateField
        id={`${id}-date`}
        label={draft.isMonthly ? 'First date received' : 'Date received'}
        hint={getDateHint(draft.receivedOn, today, draft.isMonthly)}
        value={draft.receivedOn}
        error={errors.receivedOn}
        onChange={(receivedOn) => change({ receivedOn })}
      />
      <CustomMoreDetails
        label="Add deductions"
        preview={compareMoney(deducted, '0') > 0 ? `−${formatPeso(deducted)}` : undefined}
        hasError={hasDeductionError}
      >
        <CustomDeductionsField
          id={`${id}-deduction`}
          deductions={draft.deductions}
          errors={errors}
          onChange={(deductions) => change({ deductions })}
        />
      </CustomMoreDetails>
      <CustomDialogActions>
        <CustomSubmitButton label="Add income" pendingLabel="Adding…" isPending={isPending} />
      </CustomDialogActions>
    </form>
  );
};

export default CustomAddIncomeForm;
