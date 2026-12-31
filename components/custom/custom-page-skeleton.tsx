import { Skeleton } from '@/components/ui/skeleton';

type CustomPageSkeletonProps = {
  rows?: number;
  variant?: 'list' | 'paydays';
};

const CustomPageSkeleton = ({ rows = 4, variant = 'list' }: CustomPageSkeletonProps) => {
  const rowKeys = Array.from({ length: rows }, (_, position) => `row-${position}`);

  if (variant === 'paydays') {
    return (
      <div
        role="status"
        className="grid grid-cols-1 gap-x-10 gap-y-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none lg:grid-cols-2 lg:items-start"
      >
        <span className="sr-only">Loading</span>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-end gap-x-3">
            <Skeleton className="h-14 w-56" />
            <div className="flex h-7 items-center">
              <Skeleton className="h-5 w-36" />
            </div>
          </div>
          <Skeleton className="h-3 rounded-full" />
          <div className="pt-1">
            <div className="flex min-h-12 items-center rounded-2xl bg-card px-4">
              <Skeleton className="h-4 w-56 max-w-full" />
            </div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <div className="flex h-6 items-center">
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-12 w-full rounded-lg sm:w-48" />
          </div>
          <div className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-card px-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="flex min-h-12 items-center justify-between gap-4">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex min-w-0 flex-col gap-2 motion-reduce:[&_[data-slot=skeleton]]:animate-none"
    >
      <span className="sr-only">Loading</span>
      <div className="flex min-h-12 items-center justify-between gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="@container">
        <ul className="overflow-hidden rounded-2xl bg-card">
          {rowKeys.map((key) => (
            <li key={key} className="border-b last:border-b-0">
              <div className="grid min-h-16 grid-cols-[1.5rem_minmax(0,1fr)_auto_1.5rem] items-center gap-x-3 gap-y-1.5 px-4 py-3 @xl:grid-cols-[1.5rem_minmax(0,8rem)_minmax(0,1fr)_8.5rem_1.5rem]">
                <Skeleton className="size-5" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="col-span-2 col-start-2 row-start-2 h-2.5 rounded-full @xl:col-span-1 @xl:col-start-3 @xl:row-start-1" />
                <Skeleton className="h-4 w-20 justify-self-end" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CustomPageSkeleton;
