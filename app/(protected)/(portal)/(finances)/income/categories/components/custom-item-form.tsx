'use client';

import type { ReactNode } from 'react';

import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomMoreDetails from '@/components/custom/custom-more-details';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomSwitchField from '@/components/custom/custom-switch-field';
import CustomTextField from '@/components/custom/custom-text-field';
import type { Action } from '@/lib/action-result';
import { formatPeso, moneySchema } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import { type CategoryDraft, KIND_ICONS } from '../lib/category-draft';
import { createCategorySchema } from '../schemas';

export type ItemFormMode = 'expenses' | 'goals' | 'offering' | 'debt';

type CustomItemFormProps = {
  fieldId: string;
  mode: ItemFormMode;
  initial: CategoryDraft;
  action: Action;
  submitLabel: string;
  onSaved: (draft: CategoryDraft) => void;
  secondaryAction?: ReactNode;
};

const SET_AMOUNT_HINT = 'This amount is part of the budget, not extra money.';

const describeSet = (amount: string): string => {
  const set = moneySchema.safeParse(amount);
  return set.success ? `${formatPeso(set.data)} each payday` : 'None set';
};

const CustomItemForm = ({
  fieldId,
  mode,
  initial,
  action,
  submitLabel,
  onSaved,
  secondaryAction,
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
      hint={SET_AMOUNT_HINT}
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
          {setAmountField(isBill ? 'Amount each payday' : 'Set amount each payday (optional)')}
          <CustomSwitchField
            id={`${fieldId}-bill`}
            label="This is a bill"
            hint="A bill shows under To pay until it is paid this pay period."
            value={isBill}
            onChange={handleBill}
          />
        </>
      ) : null}
      {mode === 'offering' ? setAmountField('Amount you give each payday (optional)') : null}
      {mode === 'goals' ? (
        <>
          <CustomMoneyField
            id={`${fieldId}-total`}
            label="Target, for a goal (optional)"
            value={draft.totalAmount}
            error={errors.totalAmount}
            onChange={handleTarget}
          />
          <CustomMoreDetails
            label="Set amount"
            preview={describeSet(draft.amount)}
            hasError={Boolean(errors.amount)}
          >
            {setAmountField('Set amount each payday (optional)')}
          </CustomMoreDetails>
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
