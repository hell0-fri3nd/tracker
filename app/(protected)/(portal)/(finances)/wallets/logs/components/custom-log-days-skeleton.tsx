import { Skeleton } from '@/components/ui/skeleton';

type CustomLogDaysSkeletonProps = {
  hasStatus?: boolean;
};

const createKeys = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, position) => `${name}-${position}`);

const LOG_KEYS = createKeys('log', 3);
const DAY_KEYS = createKeys('day', 5);

const renderDayRow = () => (
  <div className="grid min-h-14 grid-cols-[minmax(0,1fr)_auto_1.5rem] items-center gap-x-4 px-3 py-2 md:px-4 @xl:grid-cols-[11.5rem_minmax(0,1fr)_auto_1.5rem]">
    <Skeleton className="h-4 w-28" />
    <span className="hidden @xl:block" />
    <Skeleton className="h-4 w-16" />
    <Skeleton className="size-5 justify-self-center" />
  </div>
);

/** Stands in for the History list in the Wallets panel: summary line, then day folds, the first one open. */
const CustomLogDaysSkeleton = ({ hasStatus = true }: CustomLogDaysSkeletonProps) => (
  <div
    role={hasStatus ? 'status' : undefined}
    className="@container flex min-h-0 flex-1 flex-col overflow-hidden"
  >
    {hasStatus ? <span className="sr-only">Loading</span> : null}
    <div className="flex min-h-12 shrink-0 items-center px-4 pb-1 md:px-5">
      <Skeleton className="h-4 w-44" />
    </div>
    <div className="min-h-0 flex-1 overflow-hidden border-t">
      <div className="p-2">
        {renderDayRow()}
        <ul className="flex flex-col gap-2 pt-2 pb-1 @3xl:grid @3xl:grid-cols-2 @3xl:gap-x-4">
          {LOG_KEYS.map((key) => (
            <li key={key} className="flex min-h-14 items-center gap-3 px-3 py-2 md:px-4">
              <Skeleton className="size-6 max-sm:hidden" />
              <Skeleton className="h-4 w-32 min-w-0" />
              <Skeleton className="ml-auto h-4 w-14" />
              <span className="flex w-6 justify-center max-sm:hidden">
                <Skeleton className="size-4" />
              </span>
            </li>
          ))}
        </ul>
      </div>
      {DAY_KEYS.map((key) => (
        <div key={key} className="border-t p-2">
          {renderDayRow()}
        </div>
      ))}
    </div>
  </div>
);

export default CustomLogDaysSkeleton;
