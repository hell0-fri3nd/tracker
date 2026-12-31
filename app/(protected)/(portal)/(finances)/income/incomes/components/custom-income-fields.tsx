'use client';

import type { ReactNode } from 'react';

import CustomDeductionsField from '@/components/custom/custom-deductions-field';
import CustomTakeHome from '@/components/custom/custom-take-home';
import CustomWalletTiles from '@/components/custom/custom-wallet-tiles';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import { sumDeductions } from '@/components/custom/deduction-drafts';
import { compareMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

import type { IncomeFieldsDraft } from '../lib/income-draft';
import CustomSahodAmount from './custom-sahod-amount';

type CustomIncomeFieldsProps = {
  id: string;
  draft: IncomeFieldsDraft;
  errors: Record<string, string>;
  wallets: PickerWallet[];
  amountLabel: string;
  walletLegend?: string;
  hasAutoFocus?: boolean;
  dayField?: ReactNode;
  sameSalary?: ReactNode;
  onChange: (changes: Partial<IncomeFieldsDraft>) => void;
};

const CustomIncomeFields = ({
  id,
  draft,
  errors,
  wallets,
  amountLabel,
  walletLegend = 'Which wallet gets this money?',
  hasAutoFocus,
  dayField,
  sameSalary,
  onChange,
}: CustomIncomeFieldsProps) => {
  const deducted = sumDeductions(draft.deductions);
  const hasDeductions = compareMoney(deducted, '0') > 0;

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className={cn('grid grid-cols-1 gap-5 sm:gap-4', dayField && 'sm:grid-cols-2')}>
        <CustomSahodAmount
          id={`${id}-amount`}
          label={amountLabel}
          hint={hasDeductions ? 'Your salary before deductions.' : 'Enter the amount you receive.'}
          value={draft.amount}
          error={errors.amount}
          hasAutoFocus={hasAutoFocus}
          onChange={(amount) => onChange({ amount })}
        />
        {dayField}
      </div>
      {sameSalary}
      <CustomWalletTiles
        id={`${id}-wallet`}
        legend={walletLegend}
        value={draft.walletId}
        wallets={wallets}
        error={errors.walletId}
        onChange={(walletId) => onChange({ walletId })}
      />
      <CustomDeductionsField
        id={`${id}-deduction`}
        deductions={draft.deductions}
        errors={errors}
        onChange={(deductions) => onChange({ deductions })}
      />
      {hasDeductions ? (
        <CustomTakeHome salaryLabel="Salary" salary={draft.amount || '0'} deducted={deducted} />
      ) : null}
    </div>
  );
};

export default CustomIncomeFields;
