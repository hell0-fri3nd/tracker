import { Skeleton } from '@/components/ui/skeleton';

const DANGER_KEYS = ['clear-data', 'delete-account'];

const renderSectionTitle = () => (
  <div className="flex h-6 items-center">
    <Skeleton className="h-4 w-28" />
  </div>
);

const AccountLoading = () => (
  <div role="status" className="flex flex-col gap-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none">
    <span className="sr-only">Loading</span>
    <Skeleton className="h-14 w-full rounded-xl sm:w-96" />
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex h-7 items-center">
        <Skeleton className="h-5 w-48 max-w-full" />
      </div>
      <div className="flex h-5 items-center">
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
    </div>
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-2">
        {renderSectionTitle()}
        <div className="flex flex-col gap-4 rounded-2xl bg-card p-4">
          <div className="flex min-w-0 items-center gap-3">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex h-6 items-center">
                <Skeleton className="h-4 w-32" />
              </div>
              <div className="flex h-5 items-center">
                <Skeleton className="h-3.5 w-48 max-w-full" />
              </div>
            </div>
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-3.5 w-full" />
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        {DANGER_KEYS.map((key) => (
          <div key={key} className="flex min-w-0 flex-col gap-2">
            {renderSectionTitle()}
            <div className="flex flex-col gap-4 rounded-2xl bg-card p-4">
              <div className="flex flex-col">
                <div className="flex h-6 items-center">
                  <Skeleton className="h-4 w-full" />
                </div>
                <div className="flex h-6 items-center">
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
              <Skeleton className="h-12 w-full rounded-lg sm:w-36 sm:self-end" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default AccountLoading;
