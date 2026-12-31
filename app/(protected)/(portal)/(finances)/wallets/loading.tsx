import { Skeleton } from '@/components/ui/skeleton';

import CustomLogDaysSkeleton from './logs/components/custom-log-days-skeleton';

const WalletsLoading = () => (
  <div
    role="status"
    className="@container/page motion-reduce:[&_[data-slot=skeleton]]:animate-none"
  >
    <span className="sr-only">Loading</span>
    <div className="grid grid-cols-1 gap-6 @4xl/page:h-[calc(100dvh-var(--spacing-header)-3rem)] @4xl/page:min-h-120 @4xl/page:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl/page:grid-rows-[minmax(0,1fr)]">
      <div className="flex min-h-0 min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-11 w-64" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex h-56 gap-1 @4xl/page:h-auto @4xl/page:flex-1">
          <Skeleton className="flex-3 rounded-xl" />
          <div className="flex flex-2 flex-col gap-1">
            <Skeleton className="flex-2 rounded-xl" />
            <Skeleton className="flex-1 rounded-xl" />
          </div>
        </div>
        <div className="flex flex-col gap-2 pt-1 sm:flex-row">
          <Skeleton className="h-12 rounded-lg sm:w-44" />
          <Skeleton className="h-12 rounded-lg sm:w-36" />
        </div>
      </div>
      <div className="flex min-h-0 flex-col gap-2 overflow-hidden rounded-2xl bg-card px-4 pt-3 md:px-5">
        <div className="flex min-h-12 items-center justify-between">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-12 w-40 rounded-xl" />
        </div>
        <Skeleton className="h-12 w-full rounded-xl" />
        <CustomLogDaysSkeleton />
      </div>
    </div>
  </div>
);

export default WalletsLoading;
