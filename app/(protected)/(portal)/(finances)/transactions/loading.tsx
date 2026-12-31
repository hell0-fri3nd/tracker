import { Skeleton } from '@/components/ui/skeleton';

import CustomTransactionsBar from './components/custom-transactions-bar';
import CustomLogDaysSkeleton from './logs/components/custom-log-days-skeleton';

const TransactionsLoading = () => (
  <div className="flex flex-col">
    <CustomTransactionsBar filters={<Skeleton className="h-26 w-full sm:h-12" />} />
    <div className="pt-2">
      <CustomLogDaysSkeleton />
    </div>
  </div>
);

export default TransactionsLoading;
