import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const createKeys = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, position) => `${name}-${position}`);

const DETAIL_KEYS = createKeys('detail', 4);
const BUDGET_KEYS = createKeys('budget', 5);
const DAY_KEYS = createKeys('day', 7);
const FIRST_PHONE_DAY = 2;

const HomeLoading = () => (
  <div className="@container motion-reduce:[&_[data-slot=skeleton]]:animate-none">
    <span role="status" className="sr-only">
      Loading
    </span>
    <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @4xl:items-start @4xl:gap-x-8">
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex min-w-0 flex-col gap-3">
            <div className="relative h-44 md:h-48">
              <Skeleton className="h-11 w-44 md:h-14 md:w-56" />
              <div className="flex h-6 items-center">
                <Skeleton className="h-4 w-40" />
              </div>
              <Skeleton className="absolute inset-x-0 top-20 bottom-6 rounded-lg md:top-22" />
              <div className="absolute inset-x-0 bottom-0 flex h-5 items-end justify-between gap-4">
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <div className="flex max-w-xl flex-col">
              <div className="flex h-6 items-center">
                <Skeleton className="h-4 w-72 max-w-full" />
              </div>
              <div className="flex h-6 items-center">
                <Skeleton className="h-4 w-60 max-w-full" />
              </div>
            </div>
          </div>
          <div className="flex min-w-0 flex-col">
            <div className="flex min-h-12 items-center">
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 pb-1 @xl:grid-cols-4">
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
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex h-6 items-center">
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="@container/week rounded-2xl bg-card p-2">
            <div className="grid grid-cols-5 md:grid-cols-7">
              {DAY_KEYS.map((key, index) => (
                <div
                  key={key}
                  className={cn('flex flex-col py-2', index < FIRST_PHONE_DAY && 'max-md:hidden')}
                >
                  <div className="flex h-28 items-end justify-center pt-6 @2xl/week:h-32">
                    <Skeleton className="h-10 w-6 rounded-sm" />
                  </div>
                  <div className="flex h-6 items-end justify-center border-t border-input">
                    <Skeleton className="h-3.5 w-8" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="@container flex min-w-0 flex-col gap-3">
          <div className="flex h-6 items-center">
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="overflow-hidden rounded-2xl bg-card">
            <ul>
              {BUDGET_KEYS.map((key) => (
                <li
                  key={key}
                  className="grid min-h-16 grid-cols-[1.5rem_minmax(0,1fr)_auto_1.25rem] items-center gap-x-4 gap-y-2.5 border-b px-5 py-4 last:border-b-0 @md:grid-cols-[1.5rem_minmax(0,7rem)_minmax(0,1fr)_auto_1.25rem] @md:gap-x-5"
                >
                  <Skeleton className="size-5" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="col-span-2 col-start-2 row-start-2 h-2 rounded-full @md:col-span-1 @md:col-start-3 @md:row-start-1" />
                  <Skeleton className="col-start-3 row-start-1 h-4 w-20 justify-self-end @md:col-start-4" />
                  <Skeleton className="col-start-4 row-start-1 size-5 @md:col-start-5" />
                </li>
              ))}
            </ul>
            <div className="grid min-h-16 grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-4 border-t-8 border-background px-5 py-4">
              <Skeleton className="size-5" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        </div>
        <Skeleton className="h-14 rounded-2xl" />
      </div>
    </div>
  </div>
);

export default HomeLoading;
