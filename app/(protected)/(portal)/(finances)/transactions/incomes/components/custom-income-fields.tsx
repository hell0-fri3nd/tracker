'use client';

import type { ReactNode } from 'react';

import { addMoney, compareMoney, formatPeso, subtractMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

import type { IncomeFieldsDraft } from '../lib/income-draft';
import type { WalletOption } from '../lib/wallet-option';
import CustomDeductions from './custom-deductions';
import CustomSahodAmount from './custom-sahod-amount';
import CustomWalletTiles from './custom-wallet-tiles';

type CustomIncomeFieldsProps = {
  id: string;
  draft: IncomeFieldsDraft;
  errors: Record<string, string>;
  wallets: WalletOption[];
  amountLabel: string;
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
  hasAutoFocus,
  dayField,
  sameSalary,
  onChange,
}: CustomIncomeFieldsProps) => {
  const deducted = addMoney(...draft.deductions.map(({ amount }) => amount));
  const hasDeductions = compareMoney(deducted, '0') > 0;
  const takeHomeAmount = subtractMoney(draft.amount, deducted);
  const takeHome = hasDeductions ? (
    <div aria-live="polite" className="flex flex-col items-end">
      <p className="text-sm text-muted-foreground">Take-home pay</p>
      <p
        className={cn(
          'text-2xl font-medium tabular-nums',
          compareMoney(takeHomeAmount, '0') < 0 && 'text-warning',
        )}
      >
        {formatPeso(takeHomeAmount)}
      </p>
    </div>
  ) : null;

  return (
    <div className="flex min-w-0 flex-col gap-5 md:gap-4">
      <div className={cn('grid grid-cols-1 gap-5 sm:gap-4', dayField && 'sm:grid-cols-2')}>
        <CustomSahodAmount
          id={`${id}-amount`}
          label={amountLabel}
          hint={hasDeductions ? 'Enter the amount before deductions.' : 'Enter the amount you receive.'}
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
        legend="Which wallet gets this money?"
        value={draft.walletId}
        wallets={wallets}
        error={errors.walletId}
        onChange={(walletId) => onChange({ walletId })}
      />
      <CustomDeductions
        id={`${id}-deduction`}
        deductions={draft.deductions}
        total={deducted}
        errors={errors}
        action={takeHome}
        onChange={(deductions) => onChange({ deductions })}
      />
    </div>
  );
};

export default CustomIncomeFields;
