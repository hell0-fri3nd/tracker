'use client';

import { compareMoney, formatPeso, subtractMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

import CustomPickedMark from './custom-picked-mark';
import { getErrorId } from './field-ids';
import { PICKED_CLASSES } from './picked-classes';

export type PayFromBudget = { id: string; name: string; left: string };

type CustomPayFromProps = {
  id: string;
  value: string;
  amount: string | null;
  budgets: PayFromBudget[];
  error?: string;
  onChange: (budgetId: string) => void;
};

const CustomPayFrom = ({ id, value, amount, budgets, error, onChange }: CustomPayFromProps) => (
  <fieldset
    aria-describedby={error ? getErrorId(id) : undefined}
    className="flex min-w-0 flex-col gap-2"
  >
    <legend className="mb-2 text-base font-medium">Pay from</legend>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {budgets.map((budget) => {
        const after = amount === null ? null : subtractMoney(budget.left, amount);
        const isBelowZero = after !== null && compareMoney(after, '0') < 0;

        return (
          <label
            key={budget.id}
            className={cn(
              'group/pick relative flex min-h-18 min-w-0 cursor-pointer flex-col justify-center gap-0.5 rounded-xl border border-input px-3 py-2 text-left transition-colors hover:bg-muted active:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none',
              PICKED_CLASSES,
            )}
          >
            <input
              type="radio"
              name={id}
              value={budget.id}
              checked={value === budget.id}
              aria-invalid={Boolean(error)}
              className="sr-only"
              onChange={() => onChange(budget.id)}
            />
            <span className="truncate text-base font-medium">{budget.name}</span>
            <span className="text-sm text-muted-foreground tabular-nums wrap-anywhere">
              {formatPeso(budget.left)} now
            </span>
            {after === null ? null : (
              <span
                className={cn(
                  'text-sm tabular-nums wrap-anywhere',
                  isBelowZero ? 'font-medium text-warning' : 'text-muted-foreground',
                )}
              >
                {isBelowZero
                  ? `${formatPeso(subtractMoney('0', after))} over after`
                  : `${formatPeso(after)} after`}
              </span>
            )}
            <CustomPickedMark />
          </label>
        );
      })}
    </div>
    {error ? (
      <p id={getErrorId(id)} className="text-sm text-muted-foreground">
        {error}
      </p>
    ) : null}
  </fieldset>
);

export default CustomPayFrom;
