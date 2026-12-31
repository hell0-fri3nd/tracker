import { Skeleton } from '@/components/ui/skeleton';

const PreferencesLoading = () => (
  <div aria-busy="true" aria-label="Loading preferences" className="@container flex flex-col gap-6">
    <Skeleton className="h-14 w-full rounded-xl sm:w-96" />
    <div className="flex flex-col gap-2">
      <Skeleton className="h-6 w-80 max-w-full" />
      <Skeleton className="h-4 w-56 max-w-full" />
    </div>
    <div className="grid grid-cols-1 items-start gap-6 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex flex-col gap-3 rounded-2xl bg-card p-4">
        <Skeleton className="h-12 w-full rounded-lg" />
        {[1, 2, 3, 4, 5].map((row) => (
          <Skeleton key={row} className="h-8 w-full" />
        ))}
      </div>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 rounded-2xl bg-card p-4">
          {[1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-8 w-full" />
          ))}
        </div>
        <Skeleton className="h-20 w-full rounded-2xl" />
      </div>
    </div>
  </div>
);

export default PreferencesLoading;
