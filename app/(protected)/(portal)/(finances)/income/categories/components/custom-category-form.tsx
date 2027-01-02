'use client';

import { type ReactNode, useId } from 'react';

import CustomBudgetTiles from '@/components/custom/custom-budget-tiles';
import CustomChoiceChips from '@/components/custom/custom-choice-chips';
import CustomIcon from '@/components/custom/custom-icon';
import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomMoreDetails from '@/components/custom/custom-more-details';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomWalletPicker, { type PickerWallet } from '@/components/custom/custom-wallet-picker';
import type { Action } from '@/lib/action-result';
import type { IconName } from '@/lib/icon-names';
import { useDraftForm } from '@/lib/use-draft-form';

import {
  CATEGORY_KIND_COPY,
  type CategoryDraft,
  describeKind,
  hasRepeatChoice,
  KIND_ICONS,
  SET_AMOUNT_HINT,
} from '../lib/category-draft';
import { type CategoryKind, categoryKindSchema, createCategorySchema } from '../schemas';
import CustomCategoryName from './custom-category-name';
import CustomRepeatChoice from './custom-repeat-choice';

const KIND_OPTIONS = categoryKindSchema.options.map((value) => ({
  value,
  label: CATEGORY_KIND_COPY[value].label,
  icon: <CustomIcon name={KIND_ICONS[value]} size={24} />,
}));

type CustomCategoryFormProps = {
  initial: CategoryDraft;
  budgets: { id: string; name: string; icon?: IconName }[];
  wallets: PickerWallet[];
  action: Action;
  submitLabel: string;
  onSaved: (draft: CategoryDraft) => void;
  secondaryAction?: ReactNode;
};

const CustomCategoryForm = ({
  initial,
  budgets,
  wallets,
  action,
  submitLabel,
  onSaved,
  secondaryAction,
}: CustomCategoryFormProps) => {
  const id = useId();
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial,
    schema: createCategorySchema,
    action,
    onSaved,
  });
  const copy = CATEGORY_KIND_COPY[draft.kind];
  const isAmountShown = hasRepeatChoice(draft.kind);

  const handleKind = (kind: CategoryKind) => {
    const isIconUntouched = draft.icon === KIND_ICONS[draft.kind];
    change({ kind, icon: isIconUntouched ? KIND_ICONS[kind] : draft.icon });
  };

  const amountField = (
    <CustomMoneyField
      id={`${id}-amount`}
      label={copy.amountLabel}
      value={draft.amount}
      error={errors.amount}
      hint={SET_AMOUNT_HINT}
      onChange={(amount) => change({ amount })}
    />
  );

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomCategoryName
        id={id}
        name={draft.name}
        icon={draft.icon}
        error={errors.name}
        onChange={change}
      />
      <CustomBudgetTiles
        id={`${id}-budget`}
        legend="Budget"
        value={draft.budgetId}
        error={errors.budgetId}
        budgets={budgets}
        onChange={(budgetId) => change({ budgetId })}
      />
      <CustomWalletPicker
        id={`${id}-wallet`}
        legend="Wallet"
        value={draft.walletId}
        error={errors.walletId}
        wallets={wallets}
        onChange={(walletId) => change({ walletId })}
      />
      {copy.total ? (
        <CustomMoneyField
          id={`${id}-total`}
          label={copy.total}
          value={draft.totalAmount}
          error={errors.totalAmount}
          onChange={(totalAmount) => change({ totalAmount })}
        />
      ) : null}
      {isAmountShown ? amountField : null}
      <CustomMoreDetails
        label={isAmountShown ? 'Type' : 'Type and amount'}
        preview={describeKind(draft)}
        hasError={Boolean(errors.kind || (errors.amount && !isAmountShown))}
      >
        <CustomChoiceChips
          id={`${id}-kind`}
          legend="Category type"
          value={draft.kind}
          options={KIND_OPTIONS}
          error={errors.kind}
          onChange={handleKind}
        />
        {isAmountShown ? null : amountField}
      </CustomMoreDetails>
      {hasRepeatChoice(draft.kind) ? (
        <CustomRepeatChoice
          id={`${id}-repeat`}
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

export default CustomCategoryForm;
