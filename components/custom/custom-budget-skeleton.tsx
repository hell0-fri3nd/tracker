import { Skeleton } from '@/components/ui/skeleton';

type CustomBudgetSkeletonProps = {
  feature?: 'days' | 'card' | 'none';
  rows?: number;
};

const createKeys = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, position) => `${name}-${position}`);

const DAY_KEYS = createKeys('day', 7);

const CustomBudgetSkeleton = ({ feature = 'none', rows = 4 }: CustomBudgetSkeletonProps) => (
  <div
    role="status"
    className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none lg:mx-0 lg:h-[calc(100dvh-var(--spacing-header)-3rem)] lg:min-h-120 lg:max-w-none lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-10"
  >
    <span className="sr-only">Loading</span>
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-14 w-64 max-w-full" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-3 rounded-full" />
      </div>
      {feature === 'days' ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-10 w-60 max-w-full" />
          <div className="flex h-40 items-end gap-2 rounded-2xl bg-card px-3 pt-3 pb-10">
            {DAY_KEYS.map((key) => (
              <Skeleton key={key} className="h-16 flex-1" />
            ))}
          </div>
        </div>
      ) : null}
      {feature === 'card' ? <Skeleton className="h-36 rounded-2xl" /> : null}
    </div>
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex min-h-12 items-center justify-between gap-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-12 w-36 rounded-lg" />
      </div>
      <ul className="overflow-hidden rounded-2xl bg-card">
        {createKeys('row', rows).map((key) => (
          <li key={key} className="flex min-h-14 items-center gap-3 border-b px-4 last:border-b-0">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="ml-auto h-4 w-20" />
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export default CustomBudgetSkeleton;
