'use client';

import type { ReactNode } from 'react';

import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomMoreDetails from '@/components/custom/custom-more-details';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomSwitchField from '@/components/custom/custom-switch-field';
import CustomTextField from '@/components/custom/custom-text-field';
import CustomWalletPicker, { type PickerWallet } from '@/components/custom/custom-wallet-picker';
import type { Action } from '@/lib/action-result';
import { formatPeso, moneySchema } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import {
  type BudgetShare,
  type CategoryDraft,
  describeShare,
  hasRepeatChoice,
  KIND_ICONS,
} from '../lib/category-draft';
import { createCategorySchema } from '../schemas';
import CustomRepeatChoice from './custom-repeat-choice';

export type ItemFormMode = 'expenses' | 'goals' | 'offering' | 'debt';

type CustomItemFormProps = {
  fieldId: string;
  mode: ItemFormMode;
  initial: CategoryDraft;
  wallets: PickerWallet[];
  action: Action;
  submitLabel: string;
  onSaved: (draft: CategoryDraft) => void;
  secondaryAction?: ReactNode;
  share?: BudgetShare;
};

const describeSet = (amount: string): string => {
  const set = moneySchema.safeParse(amount);
  return set.success ? `${formatPeso(set.data)} each payday` : 'None set';
};

const CustomItemForm = ({
  fieldId,
  mode,
  initial,
  wallets,
  action,
  submitLabel,
  onSaved,
  secondaryAction,
  share,
}: CustomItemFormProps) => {
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial,
    schema: createCategorySchema,
    action,
    onSaved,
  });
  const isBill = draft.kind === 'bill';

  const handleBill = (isOn: boolean) => {
    const kind = isOn ? 'bill' : 'regular';
    change({ kind, icon: KIND_ICONS[kind] });
  };

  const handleTarget = (totalAmount: string) => {
    const kind = totalAmount.trim() === '' ? 'regular' : 'goal';
    change({ totalAmount, kind, icon: KIND_ICONS[kind] });
  };

  const setAmountField = (label: string) => (
    <CustomMoneyField
      id={`${fieldId}-amount`}
      label={label}
      value={draft.amount}
      error={errors.amount}
      hint={describeShare(share)}
      onChange={(amount) => change({ amount })}
    />
  );

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomTextField
        id={`${fieldId}-name`}
        label="Name"
        value={draft.name}
        error={errors.name}
        maxLength={60}
        onChange={(name) => change({ name })}
      />
      {mode === 'expenses' ? (
        <>
          {setAmountField('Amount each payday')}
          <CustomSwitchField
            id={`${fieldId}-bill`}
            label="This is a bill"
            hint="A bill shows under To pay until it is paid this pay period."
            value={isBill}
            onChange={handleBill}
          />
        </>
      ) : null}
      {mode === 'offering' ? setAmountField('Amount you give each payday') : null}
      {mode === 'goals' ? (
        <>
          <CustomMoneyField
            id={`${fieldId}-total`}
            label="Target, for a goal (optional)"
            value={draft.totalAmount}
            error={errors.totalAmount}
            onChange={handleTarget}
          />
          {setAmountField(
            draft.kind === 'goal' ? 'Amount each payday (optional)' : 'Amount each payday',
          )}
        </>
      ) : null}
      {mode === 'debt' ? (
        <>
          <CustomMoneyField
            id={`${fieldId}-total`}
            label="Total debt"
            value={draft.totalAmount}
            error={errors.totalAmount}
            onChange={(totalAmount) => change({ totalAmount })}
          />
          <CustomMoreDetails
            label="Set amount"
            preview={describeSet(draft.amount)}
            hasError={Boolean(errors.amount)}
          >
            <CustomMoneyField
              id={`${fieldId}-amount`}
              label="Set amount each payday (optional)"
              value={draft.amount}
              error={errors.amount}
              hint="Shown as a reminder each pay period. You still pick the budget each time you pay."
              onChange={(amount) => change({ amount })}
            />
          </CustomMoreDetails>
        </>
      ) : null}
      <CustomWalletPicker
        id={`${fieldId}-wallet`}
        legend="Wallet"
        value={draft.walletId}
        error={errors.walletId}
        wallets={wallets}
        onChange={(walletId) => change({ walletId })}
      />
      {mode !== 'debt' && hasRepeatChoice(draft.kind) ? (
        <CustomRepeatChoice
          id={`${fieldId}-repeat`}
          isEveryPayday={draft.isEveryPayday}
          onChange={(isEveryPayday) => change({ isEveryPayday })}
        />
      ) : null}
      {secondaryAction ? (
        <div className="flex items-center gap-3">
          {secondaryAction}
          <div className="min-w-0 flex-1">
            <CustomSubmitButton label={submitLabel} isPending={isPending} />
          </div>
        </div>
      ) : (
        <CustomSubmitButton label={submitLabel} isPending={isPending} />
      )}
    </form>
  );
};

export default CustomItemForm;
