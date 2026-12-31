import { useState } from 'react';

import CustomChoiceChips from '@/components/custom/custom-choice-chips';
import CustomTextButton from '@/components/custom/custom-text-button';
import { compareMoney } from '@/lib/money';

import type { InsightFilters, SpendingRow } from '../schemas';
import CustomBreakdownRow from './custom-breakdown-row';

const ROWS_SHOWN = 5;

type CustomBreakdownProps = {
  by: InsightFilters['by'];
  rows: SpendingRow[];
  hasPrevious: boolean;
  pickedId: string | undefined;
  onPick: (id: string | undefined) => void;
  onByChange: (by: InsightFilters['by']) => void;
};

const BY_OPTIONS: { value: InsightFilters['by']; label: string }[] = [
  { value: 'category', label: 'Category' },
  { value: 'budget', label: 'Budget' },
];

const CustomBreakdown = ({
  by,
  rows,
  hasPrevious,
  pickedId,
  onPick,
  onByChange,
}: CustomBreakdownProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLong = rows.length > ROWS_SHOWN + 1;
  const isPickedHidden = rows.findIndex(({ id }) => id === pickedId) >= ROWS_SHOWN;
  const isShort = isLong && !isExpanded && !isPickedHidden;
  const shownRows = isShort ? rows.slice(0, ROWS_SHOWN) : rows;
  const highest = rows
    .flatMap(({ amount, previous }) => [amount, previous])
    .reduce((top, value) => (compareMoney(value, top) > 0 ? value : top), '0.00');

  return (
    <section aria-label="Spending breakdown" className="flex min-w-0 flex-col gap-2 lg:min-h-0">
      <div className="shrink-0">
        <CustomChoiceChips
          id="spending-by"
          legend="Spending by"
          value={by}
          onChange={onByChange}
          options={BY_OPTIONS}
        />
      </div>
      <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl bg-card">
        <ul
          id="breakdown-rows"
          className="[&>li]:border-b [&>li:last-child]:border-b-0 lg:min-h-0 lg:overflow-y-auto"
        >
          {shownRows.map((row) => (
            <CustomBreakdownRow
              key={row.id}
              row={row}
              highest={highest}
              hasPrevious={hasPrevious}
              isPicked={row.id === pickedId}
              onPick={onPick}
            />
          ))}
        </ul>
        {isLong && !isPickedHidden ? (
          <CustomTextButton
            aria-expanded={isExpanded}
            aria-controls="breakdown-rows"
            className="w-full shrink-0 justify-start rounded-none border-t border-border px-4 focus-visible:-outline-offset-2"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Show less' : `Show all ${rows.length}`}
          </CustomTextButton>
        ) : null}
      </div>
    </section>
  );
};

export default CustomBreakdown;
