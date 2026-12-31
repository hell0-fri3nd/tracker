'use client';

import type { ReactNode } from 'react';

import CustomDivisionBar from '@/components/custom/custom-division-bar';
import { getDescribedBy, getErrorId } from '@/components/custom/field-ids';
import { Input } from '@/components/ui/input';
import { compareMoney, formatPeso, subtractMoney, trimAmount } from '@/lib/money';
import { handleAmountChange, handlePercentChange } from '@/lib/number-input';
import { cn } from '@/lib/utils';

import { getPlanTotals, type PlanDraftRow } from '../lib/plan-draft';

type CustomPlanFieldsProps = {
  id: string;
  rows: PlanDraftRow[];
  takeHome: string;
  errors: Record<string, string>;
  onChange: (rows: PlanDraftRow[]) => void;
  renderName?: (row: PlanDraftRow) => ReactNode;
};

const getHint = (left: string): string => {
  const difference = compareMoney(left, '0');
  if (difference < 0) {
    return 'Your budgets add up to more than your take-home pay. You can save now and fix them later.';
  }
  if (difference === 0) return 'All your take-home pay is assigned.';
  return 'Enter a percentage or an amount. The other one updates automatically.';
};

const CustomPlanFields = ({
  id,
  rows,
  takeHome,
  errors,
  onChange,
  renderName,
}: CustomPlanFieldsProps) => {
  const totals = getPlanTotals(rows, takeHome);

  const update = (rowId: string, changes: Partial<PlanDraftRow>) =>
    onChange(rows.map((row) => (row.id === rowId ? { ...row, ...changes } : row)));

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div aria-live="polite" className="flex items-baseline justify-between gap-4">
        <p className="text-base text-muted-foreground">
          {totals.isOver ? 'Over take-home pay by' : 'Unassigned'}
        </p>
        <p
          className={cn(
            'text-2xl font-medium tabular-nums',
            totals.isOver && 'text-warning',
          )}
        >
          {formatPeso(totals.isOver ? subtractMoney('0', totals.left) : totals.left)}
        </p>
      </div>
      <CustomDivisionBar
        parts={totals.rows.map(({ id: key, name, pesos }) => ({ key, name, share: Number(pesos) }))}
        rest={Number(totals.left)}
      />
      <ul className="flex flex-col">
        {totals.rows.map((row, position) => {
          const percentId = `${id}-percent-${position}`;
          const amountId = `${id}-amount-${position}`;
          const percent = row.isTyped ? String(row.share) : row.percent;
          const amount = row.isTyped ? row.amount : trimAmount(row.pesos);
          const percentError = errors[`budgets.${position}.percent`];
          const amountError = errors[`budgets.${position}.amount`];
          const error = percentError ?? amountError ?? errors[`budgets.${position}.name`];

          return (
            <li key={row.id} className="flex flex-col gap-1 border-b py-3">
              <div className="grid grid-cols-[minmax(0,1fr)_5.5rem_8rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_6rem_10rem] sm:gap-3">
                <div className="min-w-0 text-base font-medium wrap-anywhere">
                  {renderName ? renderName(row) : row.name}
                </div>
                <div className="relative">
                  <Input
                    id={percentId}
                    aria-label={`${row.name}, percentage`}
                    aria-invalid={Boolean(percentError)}
                    aria-describedby={getDescribedBy(percentId, error)}
                    inputMode="decimal"
                    autoComplete="off"
                    value={percent}
                    className="min-h-12 pr-7 pl-2.5 text-right tabular-nums md:text-base"
                    onChange={(event) =>
                      handlePercentChange(event, percent, (typed) =>
                        update(row.id, { percent: typed, isTyped: false }),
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
                    aria-invalid={Boolean(amountError)}
                    aria-describedby={getDescribedBy(percentId, error)}
                    inputMode="decimal"
                    autoComplete="off"
                    value={amount}
                    className="min-h-12 pr-2.5 pl-7 text-right tabular-nums md:text-base"
                    onChange={(event) =>
                      handleAmountChange(event, amount, (typed) =>
                        update(row.id, { amount: typed, isTyped: true }),
                      )
                    }
                  />
                </div>
              </div>
              {error ? (
                <p id={getErrorId(percentId)} className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {errors.budgets ? <p className="text-sm text-destructive">{errors.budgets}</p> : null}
      <p className="text-sm text-muted-foreground">{getHint(totals.left)}</p>
    </div>
  );
};

export default CustomPlanFields;
