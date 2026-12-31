import { Skeleton } from '@/components/ui/skeleton';

const createKeys = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, position) => `${name}-${position}`);

const DETAIL_KEYS = createKeys('detail', 4);
const BUDGET_KEYS = createKeys('budget', 4);
const DAY_KEYS = createKeys('day', 7);

const HomeLoading = () => (
  <div
    role="status"
    className="@container motion-reduce:[&_[data-slot=skeleton]]:animate-none"
  >
    <span className="sr-only">Loading</span>
    <div className="flex flex-col gap-5 @4xl:gap-6">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="grid grid-cols-1 items-end gap-x-6 gap-y-3 @4xl:grid-cols-2 @4xl:gap-y-4">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-end gap-x-3">
              <Skeleton className="h-14 w-56" />
              <div className="flex h-7 items-center">
                <Skeleton className="h-5 w-44" />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex h-6 items-center">
                <Skeleton className="h-4 w-60 max-w-full" />
              </div>
              <div className="flex h-6 items-center">
                <Skeleton className="h-4 w-64 max-w-full" />
              </div>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <Skeleton className="h-12 rounded-sm @4xl:h-20" />
            <div className="flex h-4 items-center justify-between">
              <Skeleton className="h-3 w-10" />
              <Skeleton className="h-3 w-10" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 @4xl:min-h-12 @4xl:grid-cols-[auto_minmax(0,1fr)] @4xl:items-center @4xl:gap-x-10">
          <div className="flex min-h-12 items-center">
            <Skeleton className="h-5 w-32" />
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 max-md:hidden @xl:grid-cols-4">
            {DETAIL_KEYS.map((key) => (
              <div key={key} className="flex flex-col">
                <div className="flex h-5 items-center">
                  <Skeleton className="h-3.5 w-16" />
                </div>
                <div className="flex h-6 items-center">
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-5 @4xl:grid-cols-2 @4xl:gap-6">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex h-6 items-center">
            <Skeleton className="h-4 w-16" />
          </div>
          <ul className="overflow-hidden rounded-2xl bg-card">
            {BUDGET_KEYS.map((key) => (
              <li key={key} className="border-b last:border-b-0">
                <div className="grid min-h-14 grid-cols-[1.5rem_minmax(0,1fr)_auto_1.5rem] items-center gap-x-3 gap-y-1 px-4 py-2 @xl:min-h-16 @xl:grid-cols-[1.5rem_minmax(0,8rem)_minmax(0,1fr)_8.5rem_1.5rem] @xl:gap-y-1.5 @xl:py-3">
                  <Skeleton className="size-5" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="col-span-2 col-start-2 row-start-2 h-2.5 rounded-full @xl:col-span-1 @xl:col-start-3 @xl:row-start-1" />
                  <Skeleton className="h-4 w-20 justify-self-end" />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex h-6 items-center">
            <Skeleton className="h-4 w-28" />
          </div>
          <div className="flex h-42 flex-col justify-end rounded-2xl bg-card p-2 @4xl:h-66">
            <div className="grid grid-cols-7">
              {DAY_KEYS.map((key) => (
                <div key={key} className="flex h-10 items-center justify-center">
                  <Skeleton className="h-4 w-8" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default HomeLoading;
