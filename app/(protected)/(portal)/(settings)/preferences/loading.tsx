import { Skeleton } from '@/components/ui/skeleton';

const BUDGET_KEYS = ['offering', 'savings', 'expenses', 'wants', 'debts'];
const HOME_KEYS = ['today', 'latest', 'budgets', 'to-pay'];

const renderSectionTitle = () => (
  <div className="flex h-6 items-center">
    <Skeleton className="h-4 w-24" />
  </div>
);

const renderSwitchRow = () => (
  <div className="flex min-h-12 items-center justify-between gap-4">
    <Skeleton className="h-4 w-48 max-w-full" />
    <Skeleton className="h-6 w-10 shrink-0 rounded-full" />
  </div>
);

const PreferencesLoading = () => (
  <div role="status" className="flex flex-col gap-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none">
    <span className="sr-only">Loading</span>
    <Skeleton className="h-14 w-full rounded-xl sm:w-96" />
    <div className="@container flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex h-7 items-center">
          <Skeleton className="h-5 w-80 max-w-full" />
        </div>
        <div className="flex h-5 items-center">
          <Skeleton className="h-4 w-56 max-w-full" />
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-6 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center justify-between gap-4 @4xl:min-h-12">
            {renderSectionTitle()}
            <Skeleton className="hidden h-12 w-36 rounded-lg @4xl:block" />
          </div>
          <div className="flex min-w-0 flex-col gap-3 rounded-2xl bg-card py-4">
            <div className="px-4 py-1.5">
              <Skeleton className="h-12 rounded-lg" />
            </div>
            <ul className="flex flex-col">
              {BUDGET_KEYS.map((key) => (
                <li
                  key={key}
                  className="grid min-h-12 grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2 border-b px-4 last:border-b-0 sm:grid-cols-[auto_minmax(0,1fr)_4rem_6.5rem_auto] sm:gap-3"
                >
                  <Skeleton className="size-3 rounded-xs" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-10 justify-self-end" />
                  <Skeleton className="h-4 w-20 justify-self-end" />
                  <Skeleton className="size-5 max-sm:hidden" />
                </li>
              ))}
            </ul>
            <div className="px-4 @4xl:hidden">
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <div className="hidden flex-col gap-2 @4xl:flex">
            {renderSectionTitle()}
            <ul className="flex flex-col rounded-2xl bg-card">
              {HOME_KEYS.map((key) => (
                <li key={key} className="flex min-h-14 items-center gap-2 border-b px-4 last:border-b-0">
                  <Skeleton className="h-4 w-28" />
                  <span className="ml-auto flex items-center gap-2">
                    <Skeleton className="size-6" />
                    <Skeleton className="size-6" />
                    <Skeleton className="ml-4 h-6 w-10 rounded-full" />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="hidden flex-col gap-2 @4xl:flex">
            {renderSectionTitle()}
            <div className="rounded-2xl bg-card px-4 py-2">{renderSwitchRow()}</div>
          </div>
          <div className="overflow-hidden rounded-2xl bg-card @4xl:hidden">
            <div className="flex min-h-14 items-center gap-3 px-4 py-2">
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex h-6 items-center">
                  <Skeleton className="h-4 w-16" />
                </div>
                <div className="flex h-5 items-center">
                  <Skeleton className="h-3.5 w-40" />
                </div>
              </div>
              <Skeleton className="size-5" />
            </div>
            <div className="border-t px-4 py-2">{renderSwitchRow()}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default PreferencesLoading;
