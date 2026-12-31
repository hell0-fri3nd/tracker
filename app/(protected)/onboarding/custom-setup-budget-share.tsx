'use client';

import { type FocusEvent, useId } from 'react';

import type {
  PlanDraftRow,
  PlanRow,
} from '@/app/(protected)/(portal)/(settings)/preferences/split/lib/plan-draft';
import CustomIcon from '@/components/custom/custom-icon';
import { getDescribedBy, getErrorId, getHintId } from '@/components/custom/field-ids';
import { Input } from '@/components/ui/input';
import { padAmount } from '@/lib/money';
import { formatAmountInput, handleAmountBlur, handleAmountChange, handlePercentChange } from '@/lib/number-input';
import { cn } from '@/lib/utils';
import type { SetupSplitMode } from '@/stores/onboarding-store';

import { getSetupBudgetFacts } from './setup-budgets';

type CustomSetupBudgetShareProps = {
  row: PlanRow;
  mode: SetupSplitMode;
  errors: Partial<Record<'percent' | 'amount', string>>;
  onChange: (changes: Partial<PlanDraftRow>) => void;
};

const handleFocus = (event: FocusEvent<HTMLInputElement>) => event.currentTarget.select();

const CustomSetupBudgetShare = ({ row, mode, errors, onChange }: CustomSetupBudgetShareProps) => {
  const id = useId();
  const { icon, hint } = getSetupBudgetFacts(row.id);
  const percent = row.isTyped ? String(row.share) : row.percent;
  const amount = row.isTyped ? row.amount : padAmount(row.pesos);
  const isEmpty = row.share === 0;
  const error = errors.percent ?? errors.amount;
  const getFieldProps = (fieldError?: string) => ({
    'aria-invalid': Boolean(fieldError),
    'aria-describedby': getDescribedBy(id, fieldError, hint),
  });

  return (
    <li className="flex flex-col gap-1 py-1">
      <div className="grid grid-cols-[1.5rem_minmax(0,1fr)_4.5rem_7rem] items-center gap-2 sm:grid-cols-[1.5rem_minmax(0,1fr)_5rem_8rem] sm:gap-3">
        <CustomIcon name={icon} size={24} />
        <p className={cn('truncate text-base font-medium', isEmpty && 'text-muted-foreground')}>
          {row.name}
        </p>
        {mode === 'manual' ? (
          <p className="pr-2 text-right text-base text-muted-foreground tabular-nums">
            <span className="sr-only">{row.name}, </span>
            {row.share}%
          </p>
        ) : (
          <div className="relative">
            <Input
              {...getFieldProps(errors.percent)}
              aria-label={`${row.name}, percentage`}
              inputMode="decimal"
              autoComplete="off"
              value={percent}
              className="min-h-12 rounded-xl pr-6 pl-1 text-right tabular-nums md:text-base"
              onFocus={handleFocus}
              onChange={(event) =>
                handlePercentChange(event, percent, (typed) =>
                  onChange({ percent: typed, isTyped: false }),
                )
              }
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-muted-foreground"
            >
              %
            </span>
          </div>
        )}
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-muted-foreground"
          >
            ₱
          </span>
          <Input
            {...getFieldProps(errors.amount)}
            aria-label={`${row.name}, amount in pesos`}
            inputMode="decimal"
            autoComplete="off"
            value={formatAmountInput(amount)}
            className="min-h-12 rounded-xl pr-2.5 pl-7 text-right tabular-nums md:text-base"
            onFocus={handleFocus}
            onChange={(event) =>
              handleAmountChange(event, amount, (typed) =>
                onChange({ amount: typed, isTyped: true }),
              )
            }
            onBlur={() => handleAmountBlur(amount, (typed) => onChange({ amount: typed, isTyped: true }))}
          />
        </div>
      </div>
      {hint ? (
        <p id={getHintId(id)} className="pl-8 text-sm text-muted-foreground sm:pl-9">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={getErrorId(id)} role="alert" className="pl-8 text-sm text-destructive sm:pl-9">
          {error}
        </p>
      ) : null}
    </li>
  );
};

export default CustomSetupBudgetShare;
