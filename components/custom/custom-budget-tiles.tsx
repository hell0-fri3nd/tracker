'use client';

import type { IconName } from '@/lib/icon-names';
import { cn } from '@/lib/utils';

import CustomIcon from './custom-icon';
import CustomPickedMark from './custom-picked-mark';
import { getErrorId } from './field-ids';
import { PICKED_CLASSES } from './picked-classes';

type CustomBudgetTilesProps = {
  id: string;
  legend: string;
  value: string;
  budgets: { id: string; name: string; icon?: IconName }[];
  error?: string;
  onChange: (budgetId: string) => void;
};

const CustomBudgetTiles = ({
  id,
  legend,
  value,
  budgets,
  error,
  onChange,
}: CustomBudgetTilesProps) => (
  <fieldset
    aria-describedby={error ? getErrorId(id) : undefined}
    className="@container flex min-w-0 flex-col gap-2"
  >
    <legend className="mb-2 text-base font-medium">{legend}</legend>
    <div className="grid grid-cols-3 gap-2 @xs:grid-cols-4">
      {budgets.map((budget) => (
        <label
          key={budget.id}
          className={cn(
            'group/pick relative flex min-h-18 min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-input px-1 py-2 text-center text-sm font-medium transition-colors hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none',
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
          {budget.icon ? <CustomIcon name={budget.icon} size={24} /> : null}
          <span title={budget.name} className="line-clamp-2 max-w-full wrap-anywhere">
            {budget.name}
          </span>
          <CustomPickedMark />
        </label>
      ))}
    </div>
    {error ? (
      <p id={getErrorId(id)} role="alert" className="text-sm text-destructive">
        {error}
      </p>
    ) : null}
  </fieldset>
);

export default CustomBudgetTiles;
