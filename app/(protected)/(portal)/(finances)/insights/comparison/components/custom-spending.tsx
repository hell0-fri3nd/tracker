'use client';

import { getMonthName } from '../lib/describe-spending';
import { useInsightFilters } from '../lib/use-insight-filters';
import type { Spending } from '../schemas';
import CustomBreakdown from './custom-breakdown';
import CustomSpendingAnswer from './custom-spending-answer';
import CustomWeekBars from './custom-week-bars';

type CustomSpendingProps = {
  spending: Spending;
};

const CustomSpending = ({ spending }: CustomSpendingProps) => {
  const { filters, changeFilters } = useInsightFilters();
  const { all, month, previousMonth, hasPrevious } = spending;
  const previousName = getMonthName(previousMonth);
  const rows = filters.by === 'budget' ? spending.budgets : spending.categories;
  const picked = rows.find(({ id }) => id === filters.pick);
  const shown = picked ?? all;
  const against = picked
    ? rows.find(({ id }) => id === filters.against && id !== picked.id)
    : undefined;
  const weeks = against
    ? shown.weeks.map((week, index) => ({ ...week, compare: against.weeks[index]?.total ?? null }))
    : shown.weeks;

  const handlePick = (id: string | undefined) => changeFilters({ pick: id, against: undefined });

  return (
    <div className="grid grid-cols-1 gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-8">
      <section
        aria-label="Spending comparison"
        className="flex min-w-0 flex-col gap-3 lg:min-h-0"
      >
        <CustomSpendingAnswer
          view={{ spending, shown, against, isAll: !picked }}
          rows={rows}
          onClear={() => handlePick(undefined)}
          onAgainstChange={(id) => changeFilters({ against: id })}
        />
        <CustomWeekBars
          title={`${shown.name}, spending by week`}
          weeks={weeks}
          totalLabel={against ? shown.name : getMonthName(month)}
          compareLabel={against?.name ?? previousName}
        />
      </section>
      <CustomBreakdown
        key={`${month} ${filters.by}`}
        by={filters.by}
        rows={rows}
        hasPrevious={hasPrevious}
        pickedId={picked?.id}
        onPick={handlePick}
        onByChange={(by) => changeFilters({ by, pick: undefined, against: undefined })}
      />
    </div>
  );
};

export default CustomSpending;
