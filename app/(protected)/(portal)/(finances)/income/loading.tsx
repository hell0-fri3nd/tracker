import { Skeleton } from '@/components/ui/skeleton';

const ROW_KEYS = ['first', 'second', 'third', 'fourth'] as const;

const IncomeLoading = () => (
  <div role="status" className="@container motion-reduce:[&_[data-slot=skeleton]]:animate-none">
    <span className="sr-only">Loading</span>
    <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-end gap-x-3">
            <Skeleton className="h-14 w-40" />
            <Skeleton className="mb-2 h-5 w-48" />
          </div>
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-4 w-64" />
        </div>
        <ul className="flex flex-col gap-1 rounded-2xl bg-card p-2">
          {ROW_KEYS.map((key) => (
            <li key={key} className="flex min-h-14 items-center gap-3 px-3">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-20" />
            </li>
          ))}
        </ul>
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
      <div className="hidden min-w-0 flex-col gap-4 rounded-2xl bg-card p-6 @4xl:flex">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="mt-2 h-2.5 w-full rounded-xs" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
        </div>
      </div>
    </div>
  </div>
);

export default IncomeLoading;
