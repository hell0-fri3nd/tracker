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
import CustomSwitchField from '@/components/custom/custom-switch-field';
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
      isAlsoToday: false,
      deductions: NO_DEDUCTIONS,
    },
    schema: createIncomeSchema,
    action: createIncome,
    onSaved: ({ name, amount, receivedOn, isMonthly, isAlsoToday }) => {
      const isToday = isMonthly && isAlsoToday && receivedOn > today;
      toast.success(`${name}, ${formatPeso(amount)} added`, {
        description: isMonthly
          ? `${isToday ? `Today, then every month on the ${formatOrdinal(dayOfMonthOf(receivedOn))}` : toMonthlyWords(receivedOn)}, split into your budgets.`
          : 'Split into your budgets.',
      });
      onDone();
    },
  });

  const deducted = sumDeductions(draft.deductions);
  // Offered only when the first monthly date is still ahead: the money may already be
  // in hand for this month. Off by default so nothing is counted twice.
  const canAddToday =
    draft.isMonthly && /^\d{4}-\d{2}-\d{2}$/.test(draft.receivedOn) && draft.receivedOn > today;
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
      {canAddToday ? (
        <CustomSwitchField
          id={`${id}-today`}
          label="Also add it today"
          hint="If you already got this month's. It is split into your budgets now."
          value={draft.isAlsoToday}
          onChange={(isAlsoToday) => change({ isAlsoToday })}
        />
      ) : null}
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
