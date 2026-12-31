'use client';

import type { FocusEvent, ReactNode } from 'react';

import { getDescribedBy, getErrorId } from '@/components/custom/field-ids';
import { Input } from '@/components/ui/input';
import { trimAmount } from '@/lib/money';
import { handleAmountChange, handlePercentChange } from '@/lib/number-input';
import { cn } from '@/lib/utils';

import { getPercentFieldId } from '../lib/percent-field-id';
import type { PlanDraftRow, PlanRow } from '../lib/plan-draft';

type CustomBudgetShareRowProps = {
  row: PlanRow;
  icon: ReactNode;
  errors: Partial<Record<'name' | 'percent' | 'amount', string>>;
  action?: ReactNode;
  hasPhoneIcon?: boolean;
  onChange: (changes: Partial<PlanDraftRow>) => void;
};

const handleFocus = (event: FocusEvent<HTMLInputElement>) => event.currentTarget.select();

const CustomBudgetShareRow = ({
  row,
  icon,
  errors,
  action,
  hasPhoneIcon = false,
  onChange,
}: CustomBudgetShareRowProps) => {
  const id = getPercentFieldId(row.id);
  const name = row.name || 'New budget';
  const percent = row.isTyped ? String(row.share) : row.percent;
  const amount = row.isTyped ? row.amount : trimAmount(row.pesos);
  const error = errors.name ?? errors.percent ?? errors.amount;
  const getErrorProps = (fieldError?: string) => ({
    'aria-invalid': Boolean(fieldError),
    'aria-describedby': getDescribedBy(id, fieldError),
  });

  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <span
          aria-hidden="true"
          className={cn(
            'size-6 shrink-0 items-center justify-center sm:flex',
            hasPhoneIcon ? 'flex' : 'hidden',
          )}
        >
          {icon}
        </span>
        <Input
          {...getErrorProps(errors.name)}
          aria-label={`${name}, name`}
          value={row.name}
          maxLength={60}
          placeholder="Name"
          autoComplete="off"
          className="min-h-12 flex-1 rounded-xl border-transparent bg-card px-1.5 font-medium sm:px-2.5 md:text-base"
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <div className="relative w-18 shrink-0 sm:w-20">
          <Input
            {...getErrorProps(errors.percent)}
            id={id}
            aria-label={`${name}, percentage`}
            inputMode="decimal"
            autoComplete="off"
            value={percent}
            className="min-h-12 rounded-xl pr-6 pl-1 text-right sm:pr-7 sm:pl-2 tabular-nums md:text-base"
            onFocus={handleFocus}
            onChange={(event) =>
              handlePercentChange(event, percent, (typed) =>
                onChange({ percent: typed, isTyped: false }),
              )
            }
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-2 sm:right-2.5 flex items-center text-muted-foreground"
          >
            %
          </span>
        </div>
        <div className="relative w-26 shrink-0 sm:w-30">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-muted-foreground"
          >
            ₱
          </span>
          <Input
            {...getErrorProps(errors.amount)}
            aria-label={`${name}, amount in pesos`}
            inputMode="decimal"
            autoComplete="off"
            value={amount}
            className="min-h-12 rounded-xl pr-2.5 pl-7 text-right tabular-nums md:text-base"
            onFocus={handleFocus}
            onChange={(event) =>
              handleAmountChange(event, amount, (typed) =>
                onChange({ amount: typed, isTyped: true }),
              )
            }
          />
        </div>
        {action}
      </div>
      {error ? (
        <p id={getErrorId(id)} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  );
};

export default CustomBudgetShareRow;
