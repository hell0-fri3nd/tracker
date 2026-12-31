import { Skeleton } from '@/components/ui/skeleton';

const STARTER_KEYS = ['starter-0', 'starter-1', 'starter-2', 'starter-3'];

const ChatLoading = () => (
  <div
    role="status"
    className="mx-auto flex w-full max-w-2xl flex-col gap-6 motion-reduce:[&_[data-slot=skeleton]]:animate-none"
  >
    <span className="sr-only">Loading</span>
    <div className="flex flex-col gap-8 pt-2 md:pt-8">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-14 w-72 max-w-full" />
        <Skeleton className="h-16 max-w-prose" />
      </div>
      <div className="flex flex-wrap gap-2">
        {STARTER_KEYS.map((key) => (
          <Skeleton key={key} className="h-12 w-48 rounded-xl" />
        ))}
      </div>
    </div>
    <Skeleton className="h-16 rounded-2xl" />
  </div>
);

export default ChatLoading;
