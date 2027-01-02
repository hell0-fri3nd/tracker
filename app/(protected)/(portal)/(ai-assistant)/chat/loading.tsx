import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const STARTERS = [
  { key: 'log', width: 'w-56' },
  { key: 'photo', width: 'w-60' },
  { key: 'assign', width: 'w-44' },
  { key: 'save', width: 'w-60' },
  { key: 'where', width: 'w-60' },
];

const ChatLoading = () => (
  <div
    role="status"
    className="mx-auto flex w-full max-w-2xl flex-col gap-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none"
  >
    <span className="sr-only">Loading</span>
    <div className="flex flex-col gap-8 pt-2 md:pt-8">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-12 w-72 max-w-full sm:h-14 sm:w-80" />
        <div className="flex max-w-prose flex-col gap-2 border-l-2 border-input py-0.5 pl-4">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-2/3" />
        </div>
        <div className="flex max-w-prose flex-col gap-1.5">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-1/2" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {STARTERS.map(({ key, width }) => (
          <Skeleton key={key} className={cn('h-12 max-w-full rounded-xl', width)} />
        ))}
      </div>
    </div>
    <Skeleton className="h-16 rounded-2xl" />
  </div>
);

export default ChatLoading;
