import { Skeleton } from '@/components/ui/skeleton';

import CustomLogDaysSkeleton from './logs/components/custom-log-days-skeleton';

const WALLET_KEYS = ['wallet-0', 'wallet-1', 'wallet-2'];

const WalletsLoading = () => (
  <div
    role="status"
    className="@container/page motion-reduce:[&_[data-slot=skeleton]]:animate-none"
  >
    <span className="sr-only">Loading</span>
    <div className="grid grid-cols-1 gap-6 @4xl/page:h-[calc(100dvh-var(--spacing-header)-3rem)] @4xl/page:min-h-120 @4xl/page:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl/page:grid-rows-[minmax(0,1fr)]">
      <div className="flex min-h-0 min-w-0 flex-col gap-4">
        <div className="flex min-w-0 shrink-0 flex-col gap-1">
          <div className="flex flex-wrap items-end gap-x-3">
            <Skeleton className="h-11 w-40" />
            <div className="flex h-7 items-center">
              <Skeleton className="h-5 w-36" />
            </div>
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
        <div className="flex min-h-0 flex-col gap-4">
          <Skeleton className="h-2 shrink-0 rounded-full" />
          <ul className="flex min-h-0 flex-col gap-2">
            {WALLET_KEYS.map((key) => (
              <li
                key={key}
                className="relative flex min-h-14 shrink-0 items-center gap-3 rounded-xl bg-card py-2 pr-16 pl-4"
              >
                <Skeleton className="size-2.5 shrink-0 rounded-full" />
                <Skeleton className="size-8 shrink-0 rounded-lg" />
                <Skeleton className="h-4 w-28 min-w-0" />
                <Skeleton className="ml-auto h-4 w-20 shrink-0" />
                <span className="absolute inset-y-0 right-1 flex w-12 items-center justify-center">
                  <Skeleton className="size-6" />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex shrink-0 flex-col gap-2 pt-1 sm:flex-row sm:*:flex-1 @4xl/page:*:flex-none">
          <Skeleton className="h-12 rounded-lg @4xl/page:w-36" />
        </div>
      </div>
      <div className="flex min-h-0 min-w-0 flex-col rounded-2xl bg-card @4xl/page:h-full">
        <div className="flex shrink-0 flex-col gap-2 px-4 pt-3 pb-2 md:px-5">
          <div className="flex min-h-12 items-center justify-between gap-4">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-12 w-40 rounded-xl" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-12 min-w-0 flex-1 rounded-lg" />
            <Skeleton className="h-12 w-32 shrink-0 rounded-xl" />
          </div>
        </div>
        <CustomLogDaysSkeleton hasStatus={false} />
      </div>
    </div>
  </div>
);

export default WalletsLoading;
