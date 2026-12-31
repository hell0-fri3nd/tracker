import { Skeleton } from '@/components/ui/skeleton';

const createKeys = (name: string, count: number): string[] =>
  Array.from({ length: count }, (_, position) => `${name}-${position}`);

const SECTIONS = [
  { key: 'salary', rows: createKeys('salary', 2), hasBar: false },
  { key: 'budgets', rows: createKeys('budget', 4), hasBar: true },
];
const WALLET_KEYS = createKeys('wallet', 2);
const THEME_KEYS = createKeys('theme', 3);

const SettingsLoading = () => (
  <div
    role="status"
    className="@container motion-reduce:[&_[data-slot=skeleton]]:animate-none"
  >
    <span className="sr-only">Loading</span>
    <div className="flex flex-col gap-5 @4xl:gap-6">
      <div className="flex flex-wrap items-end gap-x-3">
        <Skeleton className="h-14 w-56" />
        <div className="flex h-7 items-center">
          <Skeleton className="h-5 w-52" />
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-5 @4xl:grid-cols-2 @4xl:gap-6">
        <div className="flex min-w-0 flex-col gap-5 @4xl:gap-6">
          {SECTIONS.map(({ key, rows, hasBar }) => (
            <div key={key} className="flex min-w-0 flex-col gap-2">
              <div className="flex h-6 items-center">
                <Skeleton className="h-4 w-16" />
              </div>
              <ul className="overflow-hidden rounded-2xl bg-card">
                {rows.map((row) => (
                  <li key={row} className="border-b last:border-b-0">
                    <div className="flex min-h-14 items-center gap-3 px-4">
                      <Skeleton className="size-6 rounded-lg" />
                      <Skeleton className="h-4 w-24" />
                      {hasBar ? <Skeleton className="ml-auto h-2.5 w-10 rounded-full @md:w-24" /> : null}
                      <Skeleton className={hasBar ? 'ml-4 h-4 w-12' : 'ml-auto h-4 w-16'} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-col gap-5 @4xl:gap-6">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex h-6 items-center justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-28" />
            </div>
            <ul className="overflow-hidden rounded-2xl bg-card">
              {WALLET_KEYS.map((key) => (
                <li key={key} className="border-b last:border-b-0">
                  <div className="flex min-h-14 items-center gap-3 px-4">
                    <Skeleton className="size-6 rounded-lg" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex h-6 items-center">
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {THEME_KEYS.map((key) => (
                <Skeleton key={key} className="h-12 rounded-lg" />
              ))}
            </div>
          </div>
          <div className="flex min-h-16 items-center justify-between gap-4 rounded-2xl bg-card py-2 pr-2 pl-4">
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3.5 w-40" />
            </div>
            <Skeleton className="h-12 w-24 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default SettingsLoading;
