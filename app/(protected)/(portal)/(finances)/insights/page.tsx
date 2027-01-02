import type { Metadata } from 'next';

import { ChartColumn } from 'lucide-react';

import { listLogMonths } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomExpenseLink from '@/components/custom/custom-expense-link';
import CustomMonthSelect from '@/components/custom/custom-month-select';
import { getLinkButtonClasses } from '@/components/custom/link-button-classes';
import { formatMonth, monthOf } from '@/lib/dates';
import { readToday } from '@/lib/today';

import CustomSpending from './comparison/components/custom-spending';
import { insightFiltersSchema } from './comparison/schemas';
import { getSpending } from './interface';

export const metadata: Metadata = { title: 'Analytics' };

const InsightsPage = async ({ searchParams }: PageProps<'/insights'>) => {
  const filters = insightFiltersSchema.parse(await searchParams);
  const month = filters.month ?? monthOf(await readToday());
  const [spending, months] = await Promise.all([getSpending(month), listLogMonths()]);

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100dvh-var(--spacing-header)-3rem)] lg:min-h-120">
      <div className="w-fit">
        <CustomMonthSelect month={month} months={[...new Set([month, ...months])]} />
      </div>
      {spending.categories.length > 0 ? (
        <CustomSpending spending={spending} />
      ) : (
        <CustomEmptyState
          icon={<ChartColumn />}
          title={`Nothing spent in ${formatMonth(month)}`}
          hint="Add an expense to see where your money goes."
          action={
            <CustomExpenseLink className={getLinkButtonClasses('default')}>
              Add expense
            </CustomExpenseLink>
          }
        />
      )}
    </div>
  );
};

export default InsightsPage;
