import { Skeleton } from '@/components/ui/skeleton';

const WALLET_KEYS = ['wallet-0', 'wallet-1'];

const WalletsLoading = () => (
  <div
    role="status"
    className="@container motion-reduce:[&_[data-slot=skeleton]]:animate-none"
  >
    <span className="sr-only">Loading</span>
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="flex flex-wrap items-end gap-x-3">
          <Skeleton className="h-14 w-56" />
          <div className="flex h-7 items-center">
            <Skeleton className="h-5 w-36" />
          </div>
        </div>
        <div className="flex w-full gap-3 *:flex-1 md:w-auto md:*:flex-none">
          <Skeleton className="h-12 rounded-lg md:w-44" />
          <Skeleton className="h-12 rounded-lg md:w-36" />
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-6 @4xl:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex h-6 items-center">
            <Skeleton className="h-4 w-16" />
          </div>
          <ul className="overflow-hidden rounded-2xl bg-card">
            {WALLET_KEYS.map((key) => (
              <li key={key} className="border-b last:border-b-0">
                <div className="flex min-h-14 items-center gap-3 px-4">
                  <Skeleton className="size-6 rounded-lg" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="ml-auto h-4 w-16" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </div>
);

export default WalletsLoading;
