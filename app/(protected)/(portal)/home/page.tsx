import { type ReactNode, Suspense } from 'react';
import type { Metadata } from 'next';

import { CalendarDays } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLinkButton from '@/components/custom/custom-link-button';
import CustomPartBoundary from '@/components/custom/custom-part-boundary';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/lib/routes';
import { getToday } from '@/lib/today';
import { cn } from '@/lib/utils';

import CustomHomeBudgets from './custom-home-budgets';
import CustomHomeCarryOver from './custom-home-carry-over';
import CustomHomeDetails from './custom-home-details';
import CustomHomeDues from './custom-home-dues';
import CustomHomeLead from './custom-home-lead';
import CustomHomeWeek from './custom-home-week';
import { loadCutoff, loadHomeLayout, loadPaydays } from './home-data';
import { type HomePart, type HomePartSection, isDailyShown, listHomeParts } from './home-parts';
import { listPeriodPaydays } from './period-paydays';

export const metadata: Metadata = { title: 'Home' };

const PART_TITLES = {
  budgets: 'Budgets did not load',
  to_pay: 'Left to pay did not load',
  latest: 'Last 7 days did not load',
} as const satisfies Record<HomePartSection, string>;

const PART_SKELETONS = {
  budgets: 'h-96',
  to_pay: 'h-14',
  latest: 'h-48',
} as const satisfies Record<HomePartSection, string>;

const HomePage = async () => {
  const [summary, paydays, homeLayout] = await Promise.all([
    loadCutoff(),
    loadPaydays(),
    loadHomeLayout(),
  ]);
  const periodPaydays = listPeriodPaydays(paydays, summary.cutoff, getToday());
  const hasSalary = periodPaydays.length > 0;

  const partContent = {
    budgets: <CustomHomeBudgets />,
    to_pay: <CustomHomeDues />,
    latest: <CustomHomeWeek />,
  } as const satisfies Record<HomePartSection, ReactNode>;

  const renderPart = ({ section, order }: HomePart) => (
    <div key={section} style={{ order }} className="min-w-0">
      <CustomPartBoundary title={PART_TITLES[section]}>
        <Suspense fallback={<Skeleton className={cn('rounded-2xl', PART_SKELETONS[section])} />}>
          {partContent[section]}
        </Suspense>
      </CustomPartBoundary>
    </div>
  );

  return (
    <div className="@container">
      <div className="flex flex-col gap-6 @4xl:grid @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @4xl:items-start @4xl:gap-x-8">
        <div className="contents @4xl:flex @4xl:flex-col @4xl:gap-6">
          <div className="-order-1 flex min-w-0 flex-col gap-4">
            {hasSalary ? (
              <CustomPartBoundary title="Salary left did not load">
                <Suspense fallback={<Skeleton className="h-60 rounded-2xl" />}>
                  <CustomHomeLead
                    paydays={periodPaydays}
                    budgets={summary.budgets}
                    isDailyShown={isDailyShown(homeLayout)}
                  />
                </Suspense>
                <CustomHomeDetails paydays={periodPaydays} budgets={summary.budgets} />
              </CustomPartBoundary>
            ) : (
              <CustomEmptyState
                icon={<CalendarDays />}
                title="No salary this pay period"
                hint="Add an income to fill your budgets."
                action={<CustomLinkButton href={ROUTES.income}>Add income</CustomLinkButton>}
              />
            )}
          </div>
          {listHomeParts(homeLayout, 'main').map(renderPart)}
          <div className="order-last min-w-0">
            <CustomPartBoundary title="Last pay period did not load">
              <Suspense>
                <CustomHomeCarryOver />
              </Suspense>
            </CustomPartBoundary>
          </div>
        </div>
        <div className="contents @4xl:flex @4xl:flex-col @4xl:gap-3">
          {listHomeParts(homeLayout, 'side').map(renderPart)}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
