import type { Metadata } from 'next';

import { ChartLine } from 'lucide-react';

import { listLogMonths } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomExpenseLink from '@/components/custom/custom-expense-link';
import CustomHeaderSlot from '@/components/custom/custom-header-slot';
import CustomMonthSelect from '@/components/custom/custom-month-select';
import { getLinkButtonClasses } from '@/components/custom/link-button-classes';
import { formatMonth, monthOf } from '@/lib/dates';
import { getToday } from '@/lib/today';

import CustomSpending from './components/custom-spending';
import { getSpending } from './interface';
import { insightFiltersSchema } from './schemas';

export const metadata: Metadata = { title: 'Analytics' };

const InsightsPage = async ({ searchParams }: PageProps<'/insights'>) => {
  const filters = insightFiltersSchema.parse(await searchParams);
  const month = filters.month ?? monthOf(getToday());
  const [spending, months] = await Promise.all([getSpending(month), listLogMonths()]);

  const monthSelect = (
    <CustomMonthSelect month={month} months={[...new Set([month, ...months])]} />
  );

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100dvh-var(--spacing-header)-3rem)] lg:min-h-120">
      <div className="md:hidden">{monthSelect}</div>
      <CustomHeaderSlot>
        <div className="hidden md:block">{monthSelect}</div>
      </CustomHeaderSlot>
      {spending.categories.length > 0 ? (
        <CustomSpending spending={spending} />
      ) : (
        <CustomEmptyState
          icon={<ChartLine />}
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
