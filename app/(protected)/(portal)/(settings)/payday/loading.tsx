import { Skeleton } from '@/components/ui/skeleton';

const PaydayLoading = () => (
  <div role="status" className="flex flex-col gap-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none">
    <span className="sr-only">Loading</span>
    <Skeleton className="h-14 w-full rounded-xl sm:w-96" />
    <div className="flex flex-col gap-2">
      <Skeleton className="h-14 w-48" />
      <Skeleton className="h-4 w-80 max-w-full" />
    </div>
    <div className="flex flex-col gap-6 rounded-2xl bg-card p-4 md:p-6">
      <div className="flex items-center gap-3">
        <Skeleton className="size-3.5 rounded-full" />
        <Skeleton className="h-px flex-1" />
        <Skeleton className="size-3.5 rounded-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
      </div>
    </div>
  </div>
);

export default PaydayLoading;
