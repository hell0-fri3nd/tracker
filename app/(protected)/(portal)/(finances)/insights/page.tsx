import type { Metadata } from 'next';

import { ChartLine } from 'lucide-react';

import { listLogMonths } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomExpenseLink from '@/components/custom/custom-expense-link';
import CustomHeaderSlot from '@/components/custom/custom-header-slot';
import CustomMonthSelect from '@/components/custom/custom-month-select';
import CustomViewTabs from '@/components/custom/custom-view-tabs';
import { getLinkButtonClasses } from '@/components/custom/link-button-classes';
import { formatMonth, monthOf } from '@/lib/dates';
import { ROUTES } from '@/lib/routes';
import { readToday } from '@/lib/today';

import CustomSpending from './comparison/components/custom-spending';
import { insightFiltersSchema } from './comparison/schemas';
import CustomForecast from './forecast/components/custom-forecast';
import { getForecast, getSpending } from './interface';
import { insightViewSchema } from './schemas';

export const metadata: Metadata = { title: 'Analytics' };

const InsightsPage = async ({ searchParams }: PageProps<'/insights'>) => {
  const params = await searchParams;
  const { view } = insightViewSchema.parse(params);
  const filters = insightFiltersSchema.parse(params);
  const month = filters.month ?? monthOf(await readToday());
  const isForecast = view === 'forecast';
  const [spending, months, forecast] = await Promise.all([
    isForecast ? null : getSpending(month),
    isForecast ? [] : listLogMonths(),
    isForecast ? getForecast() : null,
  ]);

  const tabs = (
    <CustomViewTabs
      label="Analytics views"
      className="w-full md:w-64"
      tabs={[
        {
          href: `${ROUTES.insights}?month=${month}`,
          label: 'Spending',
          isActive: !isForecast,
        },
        { href: `${ROUTES.insights}?view=forecast`, label: 'Forecast', isActive: isForecast },
      ]}
    />
  );
  const monthSelect = isForecast ? null : (
    <CustomMonthSelect month={month} months={[...new Set([month, ...months])]} />
  );

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100dvh-var(--spacing-header)-3rem)] lg:min-h-120">
      <div className="flex flex-col gap-3 md:hidden">
        {monthSelect}
        {tabs}
      </div>
      <CustomHeaderSlot>
        <div className="hidden items-center gap-3 md:flex">
          {tabs}
          {monthSelect}
        </div>
      </CustomHeaderSlot>
      {forecast ? <CustomForecast forecast={forecast} /> : null}
      {spending && spending.categories.length > 0 ? <CustomSpending spending={spending} /> : null}
      {spending && spending.categories.length === 0 ? (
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
      ) : null}
    </div>
  );
};

export default InsightsPage;
