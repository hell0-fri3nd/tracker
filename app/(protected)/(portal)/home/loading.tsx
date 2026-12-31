import { Skeleton } from '@/components/ui/skeleton';

const createKeys = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, position) => `${name}-${position}`);

const DETAIL_KEYS = createKeys('detail', 4);
const BUDGET_KEYS = createKeys('budget', 6);
const DAY_KEYS = createKeys('day', 7);

const HomeLoading = () => (
  <div role="status" className="@container motion-reduce:[&_[data-slot=skeleton]]:animate-none">
    <span className="sr-only">Loading</span>
    <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @4xl:items-start @4xl:gap-x-8">
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="relative h-44 rounded-2xl md:h-48 max-md:bg-surface-dark max-md:p-4">
            <Skeleton className="h-10 w-44 md:h-14 md:w-56" />
            <Skeleton className="mt-2 h-4 w-40" />
            <Skeleton className="absolute inset-x-0 bottom-6 h-16 rounded-sm max-md:inset-x-4 max-md:bottom-10" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-60 max-w-full" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-32" />
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 @xl:grid-cols-4">
            {DETAIL_KEYS.map((key) => (
              <div key={key} className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-24" />
          <div className="grid h-40 grid-cols-7 items-end rounded-2xl bg-card p-2">
            {DAY_KEYS.map((key) => (
              <div key={key} className="flex h-10 items-center justify-center">
                <Skeleton className="h-4 w-8" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <Skeleton className="h-4 w-16" />
        <ul className="overflow-hidden rounded-2xl bg-card">
          {BUDGET_KEYS.map((key) => (
            <li key={key} className="flex min-h-14 items-center gap-3 border-b px-4 last:border-b-0">
              <Skeleton className="size-5" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="ml-auto h-4 w-20" />
            </li>
          ))}
        </ul>
        <Skeleton className="h-14 rounded-2xl" />
      </div>
    </div>
  </div>
);

export default HomeLoading;
