import { Suspense } from 'react';
import type { Metadata } from 'next';

import { z } from 'zod';

import CustomPageSkeleton from '@/components/custom/custom-page-skeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { monthOf } from '@/lib/dates';
import { getToday } from '@/lib/today';
import { cn } from '@/lib/utils';

import CustomBudgetsList from './components/custom-budgets-list';
import CustomPaydaysView from './components/custom-paydays-view';
import CustomTransactionsBar from './components/custom-transactions-bar';
import CustomLogDaysSkeleton from './logs/components/custom-log-days-skeleton';
import CustomLogSearch from './logs/components/custom-log-search';
import CustomLogsView from './logs/components/custom-logs-view';
import { logFiltersSchema } from './logs/schemas';

export const metadata: Metadata = { title: 'Transactions' };

const viewSchema = z.enum(['logs', 'paydays', 'budgets']).catch('logs');

const TransactionsPage = async ({ searchParams }: PageProps<'/transactions'>) => {
  const params = await searchParams;
  const view = viewSchema.parse(params.view);
  const parsed = logFiltersSchema.parse(params);
  const filters = { ...parsed, month: parsed.month ?? monthOf(getToday()) };
  const isLogs = view === 'logs';

  return (
    <div className="flex flex-col">
      <CustomTransactionsBar
        view={view}
        filters={
          isLogs ? (
            <Suspense fallback={<Skeleton className="h-26 w-full sm:h-12" />}>
              <CustomLogSearch filters={filters} />
            </Suspense>
          ) : null
        }
      />
      <div className={cn('[&_:is(a,button,input)]:scroll-mt-44', isLogs ? 'pt-2' : 'pt-6')}>
        <Suspense
          key={view}
          fallback={
            isLogs ? (
              <CustomLogDaysSkeleton />
            ) : (
              <CustomPageSkeleton variant={view === 'paydays' ? 'paydays' : 'list'} />
            )
          }
        >
          {view === 'logs' ? <CustomLogsView filters={filters} /> : null}
          {view === 'paydays' ? <CustomPaydaysView /> : null}
          {view === 'budgets' ? <CustomBudgetsList /> : null}
        </Suspense>
      </div>
    </div>
  );
};

export default TransactionsPage;
