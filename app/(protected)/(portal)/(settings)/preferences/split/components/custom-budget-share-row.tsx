'use client';

import type { FocusEvent, ReactNode } from 'react';

import { getErrorId } from '@/components/custom/field-ids';
import { Input } from '@/components/ui/input';
import { padAmount } from '@/lib/money';
import { formatAmountInput, handleAmountBlur, handleAmountChange, handlePercentChange } from '@/lib/number-input';

import { getAmountFieldId, getPercentFieldId } from '../lib/percent-field-id';
import type { PlanDraftRow, PlanRow } from '../lib/plan-draft';

type CustomBudgetShareRowProps = {
  row: PlanRow;
  icon: ReactNode;
  errors: Partial<Record<'percent' | 'amount', string>>;
  adjustedKey?: number;
  isPesosUnknown?: boolean;
  onChange: (changes: Partial<PlanDraftRow>) => void;
};

const handleFocus = (event: FocusEvent<HTMLInputElement>) => event.currentTarget.select();

const CustomBudgetShareRow = ({
  row,
  icon,
  errors,
  adjustedKey,
  isPesosUnknown = false,
  onChange,
}: CustomBudgetShareRowProps) => {
  const percentId = getPercentFieldId(row.id);
  const amountId = getAmountFieldId(row.id);
  const errorId = getErrorId(percentId);
  const percent = row.isTyped ? String(row.share) : row.percent;
  const amount = row.isTyped ? row.amount : padAmount(row.pesos);
  const error = errors.percent ?? errors.amount;

  return (
    <li className="relative flex flex-col gap-1">
      {adjustedKey === undefined ? null : (
        <span
          key={adjustedKey}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-2 -inset-y-1 rounded-xl bg-muted animate-out fade-out fill-mode-forwards duration-200 motion-reduce:hidden"
        />
      )}
      <div className="relative grid grid-cols-[minmax(0,1fr)_5.5rem_8rem] items-center gap-2 max-sm:grid-cols-2 sm:grid-cols-[minmax(0,1fr)_6rem_9rem]">
        <span className="flex min-w-0 items-center gap-3 text-base font-medium max-sm:col-span-2">
          <span aria-hidden="true" className="hidden size-6 shrink-0 items-center justify-center sm:flex">
            {icon}
          </span>
          <span className="min-w-0 wrap-anywhere">{row.name}</span>
        </span>
        <div className="relative">
          <Input
            id={percentId}
            aria-label={`${row.name}, percentage`}
            aria-invalid={Boolean(errors.percent)}
            aria-describedby={errors.percent ? errorId : undefined}
            inputMode="decimal"
            autoComplete="off"
            value={percent}
            className="min-h-12 rounded-xl pr-7 pl-2 text-right text-base tabular-nums md:text-base"
            onFocus={handleFocus}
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
            id={amountId}
            aria-label={`${row.name}, amount in pesos`}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? errorId : undefined}
            inputMode="decimal"
            autoComplete="off"
            disabled={isPesosUnknown}
            placeholder={isPesosUnknown ? '—' : '0'}
            value={isPesosUnknown ? '' : formatAmountInput(amount)}
            className="min-h-12 rounded-xl pr-2.5 pl-7 text-right text-base tabular-nums md:text-base"
            onFocus={handleFocus}
            onChange={(event) =>
              handleAmountChange(event, amount, (typed) => onChange({ amount: typed, isTyped: true }))
            }
            onBlur={() => handleAmountBlur(amount, (typed) => onChange({ amount: typed, isTyped: true }))}
          />
        </div>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="relative text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  );
};

export default CustomBudgetShareRow;
