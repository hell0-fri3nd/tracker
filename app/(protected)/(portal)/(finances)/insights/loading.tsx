import { Skeleton } from '@/components/ui/skeleton';

const ROW_KEYS = ['row-0', 'row-1', 'row-2'];

const InsightsLoading = () => (
  <div
    role="status"
    className="flex flex-col gap-4 motion-reduce:[&_[data-slot=skeleton]]:animate-none lg:h-[calc(100dvh-var(--spacing-header)-3rem)] lg:min-h-120"
  >
    <span className="sr-only">Loading</span>
    <Skeleton className="h-12 w-44 rounded-lg md:hidden" />
    <Skeleton className="h-14 rounded-xl md:hidden" />
    <div className="grid grid-cols-1 gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-8">
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-end gap-x-3">
            <Skeleton className="h-14 w-44" />
            <div className="flex h-7 items-center">
              <Skeleton className="h-5 w-40" />
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex h-6 items-center">
              <Skeleton className="h-4 w-full max-w-96" />
            </div>
            <div className="flex h-6 items-center md:hidden">
              <Skeleton className="h-4 w-12" />
            </div>
          </div>
        </div>
        <div className="flex h-44 min-w-0 flex-col gap-2 md:h-64 lg:h-auto lg:min-h-0 lg:flex-1">
          <Skeleton className="flex-1 rounded-xl" />
          <div className="flex h-4 items-center justify-between">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-3 w-10" />
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-2 lg:min-h-0">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-14 w-56 rounded-xl" />
        </div>
        <ul className="overflow-hidden rounded-2xl bg-card">
          {ROW_KEYS.map((key) => (
            <li key={key} className="flex min-h-13 flex-col justify-center gap-2 px-4 py-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-2.5 w-full rounded-full" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);

export default InsightsLoading;
