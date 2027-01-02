import { Skeleton } from '@/components/ui/skeleton';

const PAYDAY_KEYS = ['first', 'second'];

const renderBlock = () => <Skeleton className="h-32 w-full rounded-xl" />;

const renderDayRow = () => (
  <li className="relative grid h-8 grid-cols-[2rem_1rem_minmax(0,1fr)] items-center gap-x-3">
    <Skeleton className="h-3 w-4" />
  </li>
);

const PaydayLoading = () => (
  <div role="status" className="flex flex-col gap-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none">
    <span className="sr-only">Loading</span>
    <Skeleton className="h-14 w-full rounded-xl sm:w-96" />
    <div className="flex min-w-0 flex-col gap-1">
      <Skeleton className="h-11 w-48 md:h-14 md:w-64" />
      <div className="flex h-5 items-center">
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
    </div>
    <div className="@container flex flex-col gap-3 rounded-2xl bg-card p-4 md:p-6">
      <div className="hidden flex-col gap-2 @4xl:flex">
        <div className="flex h-4 items-center justify-between">
          <Skeleton className="h-3 w-4" />
          <Skeleton className="h-3 w-4" />
          <Skeleton className="h-3 w-4" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="size-3.5 rounded-full" />
          <Skeleton className="h-px flex-1" />
          <Skeleton className="size-3.5 rounded-full" />
          <Skeleton className="h-px flex-1" />
        </div>
        <div className="grid h-5 grid-cols-2 items-center gap-4">
          <Skeleton className="mx-auto h-4 w-32" />
          <Skeleton className="mx-auto h-4 w-32" />
        </div>
        <div className="grid grid-cols-3 gap-4 pt-1">
          {renderBlock()}
          {renderBlock()}
        </div>
      </div>
      <ol className="flex flex-col @4xl:hidden">
        {renderDayRow()}
        {PAYDAY_KEYS.map((key) => (
          <li key={key} className="flex flex-col">
            <div className="grid h-11 grid-cols-[2rem_1rem_minmax(0,1fr)] items-center gap-x-3">
              <Skeleton className="col-start-3 h-4 w-40 max-w-full" />
            </div>
            <div className="grid grid-cols-[2rem_1rem_minmax(0,1fr)] gap-x-3">
              <Skeleton className="mt-5 h-3 w-4" />
              <Skeleton className="mt-5 size-3.5 justify-self-center rounded-full" />
              <div className="py-1">{renderBlock()}</div>
            </div>
          </li>
        ))}
        {renderDayRow()}
      </ol>
    </div>
  </div>
);

export default PaydayLoading;
