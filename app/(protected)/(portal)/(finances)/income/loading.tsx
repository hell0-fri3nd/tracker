import { Skeleton } from '@/components/ui/skeleton';

const createKeys = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, position) => `${name}-${position}`);

const GROUPS = [
  { key: 'coming-up', rows: createKeys('coming-up', 1) },
  { key: 'this-period', rows: createKeys('this-period', 2) },
];
const SHARE_KEYS = createKeys('share', 5);

const IncomeLoading = () => (
  <div role="status" className="@container motion-reduce:[&_[data-slot=skeleton]]:animate-none">
    <span className="sr-only">Loading</span>
    <div className="grid grid-cols-1 gap-6 @4xl:h-[calc(100dvh-var(--spacing-header)-3rem)] @4xl:min-h-120 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex min-h-0 min-w-0 flex-col gap-6">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-end gap-x-3">
            <Skeleton className="h-11 w-36 md:h-14 md:w-44" />
            <div className="flex h-7 items-center">
              <Skeleton className="h-5 w-48" />
            </div>
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-4 w-56 max-w-full" />
          </div>
          <div className="flex min-h-12 items-center gap-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-44" />
          </div>
        </div>
        <div className="flex min-h-0 flex-col gap-2 rounded-2xl bg-card p-2">
          {GROUPS.map(({ key, rows }) => (
            <div key={key} className="flex flex-col">
              <div className="flex min-h-10 items-end px-3 pb-1">
                <Skeleton className="h-4 w-24" />
              </div>
              <ul className="flex flex-col gap-1">
                {rows.map((row) => (
                  <li
                    key={row}
                    className="grid min-h-16 grid-cols-[1.5rem_minmax(0,1fr)_auto_1.25rem] items-center gap-x-3 px-3 py-2.5"
                  >
                    <Skeleton className="size-6 rounded-md" />
                    <div className="flex min-w-0 flex-col gap-1">
                      <Skeleton className="h-4 w-28 max-w-full" />
                      <Skeleton className="h-3.5 w-12" />
                    </div>
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="size-5" />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Skeleton className="mt-auto h-12 w-full rounded-lg" />
      </div>
      <div className="hidden min-h-0 min-w-0 flex-1 flex-col gap-6 rounded-2xl bg-card p-5 md:p-6 @4xl:flex">
        <div className="flex flex-col gap-0.5">
          <div className="flex h-7 items-center">
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col">
            <div className="flex min-h-9 items-center justify-between gap-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="flex min-h-12 items-center justify-between gap-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="mt-2 flex items-center justify-between gap-4 border-t pt-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-7 w-28" />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Skeleton className="h-3 rounded-full" />
            <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
              {SHARE_KEYS.map((key) => (
                <div key={key} className="flex min-h-9 items-center justify-between gap-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-auto grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 rounded-lg" />
        </div>
      </div>
    </div>
  </div>
);

export default IncomeLoading;
