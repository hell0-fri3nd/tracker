import { Skeleton } from '@/components/ui/skeleton';

const createKeys = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, position) => `${name}-${position}`);

const LOG_KEYS = createKeys('log', 3);
const DAY_KEYS = createKeys('day', 7);

const CustomLogDaysSkeleton = () => (
  <div role="status" className="flex flex-col gap-2">
    <span className="sr-only">Loading</span>
    <div className="flex min-h-12 items-center">
      <Skeleton className="h-5 w-56" />
    </div>
    <div className="@container rounded-2xl bg-card">
      <div className="p-1">
        <div className="flex min-h-12 items-center justify-between gap-4 pr-12 pl-3">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-5 w-16" />
        </div>
        <div className="@3xl:grid @3xl:grid-cols-2">
          {LOG_KEYS.map((key) => (
            <div key={key} className="flex min-h-12 items-center gap-3 pr-12 pl-3">
              <Skeleton className="size-6" />
              <Skeleton className="h-5 w-32" />
              <Skeleton className="ml-auto h-5 w-12" />
            </div>
          ))}
        </div>
      </div>
      {DAY_KEYS.map((key) => (
        <div key={key} className="flex min-h-14 items-center justify-between gap-4 border-t py-1 pr-13 pl-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </div>
  </div>
);

export default CustomLogDaysSkeleton;
