import { Skeleton } from '@/components/ui/skeleton';

const AccountLoading = () => (
  <div aria-busy="true" aria-label="Loading your account" className="flex flex-col gap-6">
    <Skeleton className="h-14 w-full rounded-xl sm:w-96" />
    <div className="flex flex-col gap-2">
      <Skeleton className="h-6 w-48 max-w-full" />
      <Skeleton className="h-4 w-72 max-w-full" />
    </div>
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
      <Skeleton className="h-36 w-full rounded-2xl" />
      <Skeleton className="h-36 w-full rounded-2xl" />
    </div>
  </div>
);

export default AccountLoading;
