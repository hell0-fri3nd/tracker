import { Suspense } from 'react';

import { Skeleton } from '@/components/ui/skeleton';

import type { WalletIcon } from '../../schemas';
import type { LogFilters } from '../schemas';
import CustomHistoryError from './custom-history-error';
import CustomLogDaysSkeleton from './custom-log-days-skeleton';
import CustomLogMonth from './custom-log-month';
import CustomLogSearch from './custom-log-search';
import CustomLogsView from './custom-logs-view';

type CustomHistoryPanelProps = {
  filters: LogFilters & { month: string };
  pickedWallet: { name: string; icon: WalletIcon } | null;
};

const CustomHistoryPanel = ({ filters, pickedWallet }: CustomHistoryPanelProps) => (
  <section
    aria-labelledby="history-title"
    className="flex min-h-0 min-w-0 flex-col rounded-2xl bg-card @4xl/page:h-full"
  >
    <div className="z-10 flex shrink-0 flex-col gap-2 rounded-t-2xl bg-card px-4 pt-3 pb-2 md:px-5 [@media(min-height:40rem)]:sticky [@media(min-height:40rem)]:top-header @4xl/page:[@media(min-height:40rem)]:static">
      <div className="flex min-h-12 items-center justify-between gap-4">
        <h2 id="history-title" className="text-lg font-semibold">
          History
        </h2>
        <Suspense fallback={<Skeleton className="h-12 w-40 rounded-xl" />}>
          <CustomLogMonth month={filters.month} />
        </Suspense>
      </div>
      <Suspense
        fallback={
          <div className="flex gap-2">
            <Skeleton className="h-12 min-w-0 flex-1 rounded-lg" />
            <Skeleton className="h-12 w-32 shrink-0 rounded-xl" />
          </div>
        }
      >
        <CustomLogSearch filters={filters} pickedWallet={pickedWallet} />
      </Suspense>
    </div>
    <CustomHistoryError>
      <Suspense
        key={JSON.stringify(filters)}
        fallback={<CustomLogDaysSkeleton />}
      >
        <CustomLogsView filters={filters} />
      </Suspense>
    </CustomHistoryError>
  </section>
);

export default CustomHistoryPanel;
