'use client';

import { useId } from 'react';

import CustomAmountInput from '@/components/custom/custom-amount-input';
import CustomBudgetTiles from '@/components/custom/custom-budget-tiles';
import CustomDialogHeaderSlot from '@/components/custom/custom-dialog-header-slot';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import type { Action } from '@/lib/action-result';
import { cn } from '@/lib/utils';

import type { ExpenseDraft, ExpenseOptions } from '../lib/expense-options';
import { useExpenseForm } from '../lib/use-expense-form';
import CustomDateChip from './custom-date-chip';
import CustomExpenseDetails from './custom-expense-details';
import CustomExpenseSummary from './custom-expense-summary';
import CustomUsualItems from './custom-usual-items';

type CustomExpenseFormProps = {
  initial: ExpenseDraft;
  options: ExpenseOptions;
  action: Action;
  submitLabel: string;
  onSaved: (draft: ExpenseDraft) => void;
  hasUsualItems?: boolean;
  isPage?: boolean;
};

// One spacing scale for the whole form (design system §8):
// 8px label to input and input to its chips, 20px between fields,
// 32px between the two columns, 24px dialog padding on desktop, 16px on a phone.
// On a wide dialog the left column holds the money (Amount, Budget, usual items)
// and the right column what it was for (Category, Name, Note); the DOM order
// stays Amount, Budget, Category, Name, Note, then the usual items.
const CustomExpenseForm = ({
  initial,
  options,
  action,
  submitLabel,
  onSaved,
  hasUsualItems = false,
  isPage = false,
}: CustomExpenseFormProps) => {
  const id = useId();
  const form = useExpenseForm({ initial, options, action, onSaved });
  const { draft, errors } = form;

  const dateChip = (
    <CustomDateChip
      id={`${id}-date`}
      value={draft.datedOn}
      today={options.today}
      error={errors.datedOn}
      onChange={(datedOn) => form.change({ datedOn })}
    />
  );

  return (
    <form
      noValidate
      data-dialog-width="wide"
      className="@container flex min-h-full flex-col gap-5 [&_:is(input,button)]:scroll-mb-40"
      onSubmit={form.handleSubmit}
    >
      <CustomDialogHeaderSlot fallback={<div className="flex">{dateChip}</div>}>
        {dateChip}
      </CustomDialogHeaderSlot>
      <div className="grid grid-cols-1 content-start items-start gap-5 @xl:grid-cols-2 @xl:grid-rows-[auto_auto_1fr] @xl:gap-x-8">
        {/* pt-1 drops the 74px amount block so its underline meets the bottom
            of the 78px Category field (22px label + 8px gap + 48px input). */}
        <div className="min-w-0 @xl:col-start-1 @xl:row-start-1 @xl:pt-1">
          <CustomAmountInput
            id={`${id}-amount`}
            label="Amount in pesos"
            value={draft.amount}
            error={errors.amount}
            hasAutoFocus
            onChange={(amount) => form.change({ amount })}
          />
        </div>
        <div className="min-w-0 @xl:col-start-1 @xl:row-start-2">
          <CustomBudgetTiles
            id={`${id}-budget`}
            legend="Budget"
            value={draft.budgetId}
            error={errors.budgetId}
            budgets={options.budgets}
            onChange={form.pickBudget}
          />
        </div>
        <div className="min-w-0 @xl:col-start-2 @xl:row-span-3 @xl:row-start-1">
          <CustomExpenseDetails id={id} form={form} options={options} />
        </div>
        {hasUsualItems ? (
          <div className="min-w-0 empty:hidden @xl:col-start-1 @xl:row-start-3">
            <CustomUsualItems options={options} onPick={form.pickUsual} />
          </div>
        ) : null}
      </div>
      <div
        className={cn(
          'mt-auto flex flex-col gap-4 @xl:grid @xl:grid-cols-2 @xl:items-center @xl:gap-x-8',
          !isPage &&
            'sticky -bottom-6 -mx-4 -mb-6 border-t bg-popover px-4 pt-4 pb-6 md:-mx-6 md:px-6',
        )}
      >
        <CustomExpenseSummary
          draft={draft}
          initial={initial}
          options={options}
        />
        <CustomSubmitButton label={submitLabel} isPending={form.isPending} />
      </div>
    </form>
  );
};

export default CustomExpenseForm;
