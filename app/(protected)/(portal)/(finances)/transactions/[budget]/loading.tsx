import { Skeleton } from '@/components/ui/skeleton';

const createKeys = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, position) => `${name}-${position}`);

const DAY_KEYS = createKeys('day', 7);
const CATEGORY_KEYS = createKeys('category', 2);
const FOLD_KEYS = createKeys('fold', 3);

const BudgetLoading = () => (
  <div role="status" className="motion-reduce:[&_[data-slot=skeleton]]:animate-none">
    <span className="sr-only">Loading</span>
    <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-end gap-x-3">
            <Skeleton className="h-14 w-64 max-w-full" />
            <div className="flex h-7 items-center">
              <Skeleton className="h-5 w-32" />
            </div>
          </div>
          <Skeleton className="h-3 rounded-full" />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex h-6 items-center">
            <Skeleton className="h-4 w-52 max-w-full" />
          </div>
          <div className="flex h-51 flex-col justify-between rounded-2xl bg-card px-3 pt-3 pb-2">
            <div className="flex flex-col gap-2">
              <div className="flex h-20 items-end border-b" />
              <div className="flex">
                {DAY_KEYS.map((key) => (
                  <div key={key} className="flex h-11 flex-1 flex-col items-center justify-center gap-1">
                    <Skeleton className="h-3.5 w-7" />
                    <Skeleton className="h-3.5 w-5" />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-1.5 pb-1">
              <Skeleton className="h-4 w-60 max-w-full" />
              <Skeleton className="h-3.5 w-48 max-w-full" />
            </div>
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-4 pt-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex h-6 items-center">
            <Skeleton className="h-4 w-20" />
          </div>
          <ul className="overflow-hidden rounded-2xl bg-card">
            {CATEGORY_KEYS.map((key) => (
              <li key={key} className="border-b last:border-b-0">
                <div className="flex min-h-14 items-center gap-3 px-4">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="ml-auto h-4 w-16" />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Skeleton className="h-12 w-40 rounded-lg" />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        {FOLD_KEYS.map((key) => (
          <div key={key} className="flex min-h-12 items-center rounded-2xl bg-card px-4">
            <Skeleton className="h-4 w-44" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default BudgetLoading;
