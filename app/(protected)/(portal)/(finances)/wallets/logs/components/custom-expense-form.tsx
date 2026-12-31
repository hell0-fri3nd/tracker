'use client';

import { type ReactNode, useId } from 'react';

import CustomAmountInput from '@/components/custom/custom-amount-input';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import type { Action } from '@/lib/action-result';
import { cn } from '@/lib/utils';

import type { ExpenseDraft, ExpenseOptions } from '../lib/expense-options';
import { useExpenseForm } from '../lib/use-expense-form';
import CustomExpenseDetails from './custom-expense-details';
import CustomExpenseSummary from './custom-expense-summary';
import CustomExpenseTarget from './custom-expense-target';
import CustomUsualItems from './custom-usual-items';

type CustomExpenseFormProps = {
  initial: ExpenseDraft;
  options: ExpenseOptions;
  action: Action;
  submitLabel: string;
  onSaved: (draft: ExpenseDraft) => void;
  newCategory?: ReactNode;
  hasUsualItems?: boolean;
  isPage?: boolean;
};

const CustomExpenseForm = ({
  initial,
  options,
  action,
  submitLabel,
  onSaved,
  newCategory,
  hasUsualItems = false,
  isPage = false,
}: CustomExpenseFormProps) => {
  const id = useId();
  const form = useExpenseForm({ initial, options, action, onSaved });
  const { draft, errors } = form;

  return (
    <form
      noValidate
      data-dialog-width="wide"
      className="@container flex min-h-full flex-col gap-4 [&_:is(input,button)]:scroll-mb-40"
      onSubmit={form.handleSubmit}
    >
      <div className="grid grid-cols-1 gap-6 @xl:grid-cols-2 @xl:grid-rows-[auto_1fr] @xl:gap-x-10">
        <div className="flex min-w-0 flex-col gap-6">
          <CustomAmountInput
            id={`${id}-amount`}
            label="Amount in pesos"
            value={draft.amount}
            error={errors.amount}
            hasAutoFocus
            onChange={(amount) => form.change({ amount })}
          />
          {hasUsualItems ? <CustomUsualItems options={options} onPick={form.pickUsual} /> : null}
        </div>
        <div className="min-w-0 @xl:col-start-2 @xl:row-span-2 @xl:row-start-1">
          <CustomExpenseTarget
            id={id}
            draft={draft}
            errors={errors}
            options={options}
            newCategory={newCategory}
            onPick={form.pickTarget}
          />
        </div>
        <div className="min-w-0">
          <CustomExpenseDetails
            id={id}
            form={form}
            options={options}
            isInitiallyOpen={initial.id !== ''}
          />
        </div>
      </div>
      <div
        className={cn(
          'mt-auto flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:gap-10',
          !isPage && 'sticky -bottom-6 -mb-6 border-t bg-popover pt-3 pb-6',
        )}
      >
        <CustomExpenseSummary draft={draft} initial={initial} options={options} />
        <div className="@xl:w-64 @xl:shrink-0">
          <CustomSubmitButton label={submitLabel} isPending={form.isPending} />
        </div>
      </div>
    </form>
  );
};

export default CustomExpenseForm;
