'use client';

import CustomTextField from '@/components/custom/custom-text-field';
import { getErrorId } from '@/components/custom/field-ids';

import { DEBTS_BUDGET_ID, type ExpenseOptions, listBudgetCategories } from '../lib/expense-options';
import type { ExpenseForm } from '../lib/use-expense-form';
import CustomCategoryCombobox from './custom-category-combobox';
import CustomPastNames from './custom-past-names';

type CustomExpenseDetailsProps = {
  id: string;
  form: ExpenseForm;
  options: ExpenseOptions;
};

const CustomExpenseDetails = ({ id, form, options }: CustomExpenseDetailsProps) => {
  const { draft, errors } = form;
  const isDebts = draft.budgetId === DEBTS_BUDGET_ID;
  const budgetName = options.budgets.find((budget) => budget.id === draft.budgetId)?.name ?? '';

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <CustomCategoryCombobox
        key={draft.budgetId}
        id={`${id}-category`}
        label={isDebts ? 'Debt' : 'Category'}
        value={draft.categoryName}
        categories={listBudgetCategories(options, draft.budgetId)}
        budgetName={budgetName}
        canCreate={!isDebts}
        error={errors.categoryName}
        onChange={form.typeCategory}
      />
      <div className="flex min-w-0 flex-col gap-2">
        <CustomTextField
          id={`${id}-name`}
          label="Name"
          value={draft.name}
          error={errors.name}
          placeholder="What was it for?"
          maxLength={60}
          onChange={form.typeName}
        />
        <CustomPastNames draft={draft} options={options} onPick={form.pickName} />
      </div>
      <CustomTextField
        id={`${id}-note`}
        label="Note (optional)"
        value={draft.description}
        error={errors.description}
        maxLength={200}
        onChange={(description) => form.change({ description })}
      />
      {errors.datedOn ? (
        <p id={getErrorId(`${id}-date`)} role="alert" className="text-sm text-destructive">
          {errors.datedOn}
        </p>
      ) : null}
    </div>
  );
};

export default CustomExpenseDetails;
