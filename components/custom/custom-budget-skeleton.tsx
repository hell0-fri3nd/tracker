import { Skeleton } from '@/components/ui/skeleton';

type CustomBudgetSkeletonProps = {
  feature?: 'days' | 'wallets' | 'afford' | 'none';
  rows?: number;
  hasFill?: boolean;
};

const createKeys = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, position) => `${name}-${position}`);

const DAY_KEYS = createKeys('day', 7);
const WALLET_KEYS = createKeys('wallet', 3);
const RECENT_KEYS = createKeys('recent', 3);

const renderRecent = () => (
  <div className="flex min-w-0 flex-col gap-2">
    <div className="flex min-h-12 items-center gap-3">
      <Skeleton className="h-4 w-16" />
      <Skeleton className="h-4 w-28" />
    </div>
    <ul className="overflow-hidden rounded-2xl bg-card">
      {RECENT_KEYS.map((key) => (
        <li key={key} className="flex min-h-12 items-center gap-3 border-b px-4 py-2 last:border-b-0">
          <Skeleton className="size-6" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="ml-auto h-4 w-16" />
        </li>
      ))}
    </ul>
  </div>
);

const renderDays = () => (
  <div className="flex min-w-0 flex-col gap-3">
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-end gap-x-2">
        <div className="flex h-7 items-center">
          <Skeleton className="h-5 w-28" />
        </div>
        <Skeleton className="h-11 w-32" />
        <div className="flex h-7 items-center">
          <Skeleton className="h-5 w-10" />
        </div>
      </div>
      <div className="flex h-5 items-center">
        <Skeleton className="h-4 w-40" />
      </div>
    </div>
    <div className="min-w-0 rounded-2xl bg-card px-3 pt-3 pb-2">
      <div className="flex min-w-0">
        {DAY_KEYS.map((key) => (
          <div key={key} className="flex min-w-0 flex-1 flex-col py-1">
            <div className="flex h-20 items-end justify-center">
              <Skeleton className="h-12 w-3 rounded-sm" />
            </div>
            <div className="flex flex-col items-center gap-1 border-t border-input pt-1">
              <Skeleton className="h-4 w-7" />
              <Skeleton className="h-4 w-4" />
            </div>
          </div>
        ))}
      </div>
      <div className="flex h-8 items-end">
        <Skeleton className="h-4 w-48 max-w-full" />
      </div>
    </div>
  </div>
);

const renderWallets = () => (
  <div className="flex min-w-0 flex-col gap-2">
    <div className="flex min-h-12 items-center justify-between gap-4">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-20" />
    </div>
    <div className="flex flex-col gap-1 rounded-2xl bg-card px-4 pt-4 pb-3">
      <Skeleton className="h-3 rounded-full" />
      <ul>
        {WALLET_KEYS.map((key) => (
          <li key={key} className="flex min-h-12 items-center gap-3 border-b py-2 last:border-b-0">
            <Skeleton className="size-6" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="ml-auto h-4 w-16" />
            <Skeleton className="size-5" />
          </li>
        ))}
      </ul>
      <div className="flex h-5 items-center">
        <Skeleton className="h-3.5 w-64 max-w-full" />
      </div>
    </div>
  </div>
);

const renderAfford = () => (
  <div className="flex min-w-0 flex-col gap-2">
    <div className="flex h-6 items-center">
      <Skeleton className="h-4 w-32" />
    </div>
    <div className="flex flex-col gap-2">
      <div className="border-b-2 border-input pb-2">
        <Skeleton className="h-14 w-48 sm:h-16" />
      </div>
      <div className="flex h-5 items-center">
        <Skeleton className="h-4 w-56 max-w-full" />
      </div>
    </div>
  </div>
);

const FEATURES = {
  days: renderDays,
  wallets: renderWallets,
  afford: renderAfford,
  none: () => null,
} as const;

const CustomBudgetSkeleton = ({
  feature = 'none',
  rows = 4,
  hasFill = true,
}: CustomBudgetSkeletonProps) => (
  <div
    role="status"
    className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none lg:mx-0 lg:h-[calc(100dvh-var(--spacing-header)-3rem)] lg:min-h-120 lg:max-w-none lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-10"
  >
    <span className="sr-only">Loading</span>
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-end gap-x-3">
            <Skeleton className="h-11 w-44 sm:h-14 sm:w-56" />
            <div className="flex h-7 items-center">
              <Skeleton className="h-5 w-24" />
            </div>
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
        </div>
        <Skeleton className="h-3 rounded-full" />
      </div>
      {renderRecent()}
      {FEATURES[feature]()}
    </div>
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex min-h-12 items-center justify-between gap-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-12 w-40 rounded-lg" />
      </div>
      <ul className="overflow-hidden rounded-2xl bg-card">
        {createKeys('row', rows).map((key) => (
          <li
            key={key}
            className="flex min-h-14 flex-col justify-center gap-1.5 border-b py-2 pr-2 pl-4 last:border-b-0"
          >
            <div className="flex h-6 items-center justify-between gap-3 pr-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-20" />
            </div>
            {hasFill ? <Skeleton className="mr-2 h-1.5 rounded-full" /> : null}
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export default CustomBudgetSkeleton;
