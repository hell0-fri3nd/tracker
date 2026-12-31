import { useState } from 'react';

import CustomTextButton from '@/components/custom/custom-text-button';
import CustomViewTabs from '@/components/custom/custom-view-tabs';
import { compareMoney } from '@/lib/money';
import { ROUTES } from '@/lib/routes';

import type { InsightFilters, SpendingRow } from '../schemas';
import CustomBreakdownRow from './custom-breakdown-row';

const ROWS_SHOWN = 5;

type CustomBreakdownProps = {
  by: InsightFilters['by'];
  rows: SpendingRow[];
  month: string;
  hasPrevious: boolean;
  pickedId: string | undefined;
  onPick: (id: string | undefined) => void;
};

const CustomBreakdown = ({
  by,
  rows,
  month,
  hasPrevious,
  pickedId,
  onPick,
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
    <section
      aria-labelledby="breakdown-title"
      className="flex min-w-0 flex-col gap-2 lg:min-h-0"
    >
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 id="breakdown-title" className="shrink-0 text-base font-medium">
          Spending by
        </h2>
        <CustomViewTabs
          label="Group spending by"
          className="w-56 sm:w-56"
          tabs={[
            {
              href: `${ROUTES.insights}?month=${month}`,
              label: 'Category',
              isActive: by === 'category',
            },
            {
              href: `${ROUTES.insights}?month=${month}&by=budget`,
              label: 'Budget',
              isActive: by === 'budget',
            },
          ]}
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
