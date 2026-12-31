'use client';

import { type ReactNode, useId } from 'react';

import CustomBudgetTiles from '@/components/custom/custom-budget-tiles';
import CustomChoiceChips from '@/components/custom/custom-choice-chips';
import CustomIcon from '@/components/custom/custom-icon';
import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomMoreDetails from '@/components/custom/custom-more-details';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import type { Action } from '@/lib/action-result';
import type { IconName } from '@/lib/icon-names';
import { useDraftForm } from '@/lib/use-draft-form';

import {
  CATEGORY_KIND_COPY,
  type CategoryDraft,
  describeKind,
  KIND_ICONS,
} from '../lib/category-draft';
import { type CategoryKind, categoryKindSchema, createCategorySchema } from '../schemas';
import CustomCategoryName from './custom-category-name';

const KIND_OPTIONS = categoryKindSchema.options.map((value) => ({
  value,
  label: CATEGORY_KIND_COPY[value].label,
  icon: <CustomIcon name={KIND_ICONS[value]} size={24} />,
}));

type CustomCategoryFormProps = {
  initial: CategoryDraft;
  budgets: { id: string; name: string; icon?: IconName }[];
  action: Action;
  submitLabel: string;
  onSaved: (draft: CategoryDraft) => void;
  secondaryAction?: ReactNode;
};

const CustomCategoryForm = ({
  initial,
  budgets,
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
  const isBill = draft.kind === 'bill';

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
      hint="This amount is part of the budget, not extra money."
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
      {copy.total ? (
        <CustomMoneyField
          id={`${id}-total`}
          label={copy.total}
          value={draft.totalAmount}
          error={errors.totalAmount}
          onChange={(totalAmount) => change({ totalAmount })}
        />
      ) : null}
      {isBill ? amountField : null}
      <CustomMoreDetails
        label={isBill ? 'Type' : 'Type and amount'}
        preview={describeKind(draft)}
        hasError={Boolean(errors.kind || (errors.amount && !isBill))}
      >
        <CustomChoiceChips
          id={`${id}-kind`}
          legend="Category type"
          value={draft.kind}
          options={KIND_OPTIONS}
          error={errors.kind}
          onChange={handleKind}
        />
        {isBill ? null : amountField}
      </CustomMoreDetails>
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
