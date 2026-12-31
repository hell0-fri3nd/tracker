'use client';

import { useId } from 'react';

import { getDivisionClass } from '@/components/custom/division-classes';
import { getDescribedBy, getErrorId } from '@/components/custom/field-ids';
import { Input } from '@/components/ui/input';
import { trimAmount } from '@/lib/money';
import { handleAmountChange, handlePercentChange } from '@/lib/number-input';
import { cn } from '@/lib/utils';

import type { PlanDraftRow, PlanRow } from '../lib/plan-draft';

type CustomSetupBudgetRowProps = {
  row: PlanRow;
  position: number;
  errors: Partial<Record<'name' | 'percent' | 'amount', string>>;
  onChange: (changes: Partial<PlanDraftRow>) => void;
};

const CustomSetupBudgetRow = ({ row, position, errors, onChange }: CustomSetupBudgetRowProps) => {
  const id = useId();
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
      <div className="grid grid-cols-[auto_minmax(0,1fr)_5rem_7.5rem] items-center gap-2">
        <span
          aria-hidden="true"
          className={cn('size-3 rounded-xs', getDivisionClass(position, false))}
        />
        <Input
          {...getErrorProps(errors.name)}
          aria-label={`${name}, name`}
          value={row.name}
          maxLength={60}
          placeholder="Name"
          autoComplete="off"
          className="min-h-12 border-transparent px-1 font-medium hover:border-input md:text-base"
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <div className="relative">
          <Input
            {...getErrorProps(errors.percent)}
            aria-label={`${name}, percentage`}
            inputMode="decimal"
            autoComplete="off"
            value={percent}
            className="min-h-12 pr-7 pl-2 text-right tabular-nums md:text-base"
            onChange={(event) =>
              handlePercentChange(event, percent, (typed) =>
                onChange({ percent: typed, isTyped: false }),
              )
            }
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-muted-foreground"
          >
            %
          </span>
        </div>
        <div className="relative">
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
            className="min-h-12 pr-2.5 pl-7 text-right tabular-nums md:text-base"
            onChange={(event) =>
              handleAmountChange(event, amount, (typed) =>
                onChange({ amount: typed, isTyped: true }),
              )
            }
          />
        </div>
      </div>
      {error ? (
        <p id={getErrorId(id)} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  );
};

export default CustomSetupBudgetRow;
