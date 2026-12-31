'use client';

import CustomDateField from '@/components/custom/custom-date-field';
import CustomMoreDetails from '@/components/custom/custom-more-details';
import CustomSelectField from '@/components/custom/custom-select-field';
import CustomTextField from '@/components/custom/custom-text-field';
import { formatDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';

import { type ExpenseOptions, getAutoName } from '../lib/expense-options';
import type { ExpenseForm } from '../lib/use-expense-form';
import CustomPastNames from './custom-past-names';

const DETAIL_FIELDS = ['name', 'datedOn', 'walletId', 'description'] as const;

type CustomExpenseDetailsProps = {
  id: string;
  form: ExpenseForm;
  options: ExpenseOptions;
  isInitiallyOpen: boolean;
};

const CustomExpenseDetails = ({ id, form, options, isInitiallyOpen }: CustomExpenseDetailsProps) => {
  const { draft, errors } = form;
  const autoName = getAutoName(options, draft);
  const isToday = draft.datedOn === '' || draft.datedOn === options.today;
  const day = isToday ? 'today' : formatDay(draft.datedOn);

  return (
    <CustomMoreDetails
      preview={`${draft.name.trim() || autoName}, ${day}`}
      isInitiallyOpen={isInitiallyOpen}
      hasError={DETAIL_FIELDS.some((field) => errors[field])}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <CustomTextField
          id={`${id}-name`}
          label="Name (optional)"
          value={draft.name}
          error={errors.name}
          placeholder={autoName}
          maxLength={60}
          onChange={form.typeName}
        />
        <CustomPastNames draft={draft} options={options} onPick={form.pickName} />
      </div>
      <div className="grid grid-cols-2 items-start gap-3">
        <CustomDateField
          id={`${id}-date`}
          label="Date"
          value={draft.datedOn}
          error={errors.datedOn}
          max={options.today}
          onChange={(datedOn) => form.change({ datedOn })}
        />
        <CustomSelectField
          id={`${id}-wallet`}
          label="Wallet"
          value={draft.walletId}
          error={errors.walletId}
          options={options.wallets.map((wallet) => ({
            value: wallet.id,
            label: `${wallet.name}, ${formatPeso(wallet.balance)}`,
          }))}
          onChange={form.pickWallet}
        />
        <div className="col-span-2">
          <CustomTextField
            id={`${id}-note`}
            label="Note (optional)"
            value={draft.description}
            error={errors.description}
            maxLength={200}
            onChange={(description) => form.change({ description })}
          />
        </div>
      </div>
    </CustomMoreDetails>
  );
};

export default CustomExpenseDetails;
