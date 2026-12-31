import type { ReactNode } from 'react';

import CustomViewTabs from '@/components/custom/custom-view-tabs';
import { TRANSACTION_VIEWS } from '@/lib/routes';

type TransactionView = keyof typeof TRANSACTION_VIEWS;

type CustomTransactionsBarProps = {
  view?: TransactionView;
  filters?: ReactNode;
};

const CustomTransactionsBar = ({ view, filters }: CustomTransactionsBarProps) => (
  <div className="top-header z-10 -mt-6 flex flex-wrap items-center gap-2 border-b bg-background py-2 md:py-3 [@media(min-height:40rem)]:sticky">
    <CustomViewTabs
      label="Transactions views"
      shouldScrollToTop
      className="sm:w-full md:w-72"
      tabs={[
        { href: TRANSACTION_VIEWS.logs, label: 'History', isActive: view === 'logs' },
        { href: TRANSACTION_VIEWS.paydays, label: 'Paydays', isActive: view === 'paydays' },
        { href: TRANSACTION_VIEWS.budgets, label: 'Budgets', isActive: view === 'budgets' },
      ]}
    />
    {filters ? <div className="w-full md:w-auto md:min-w-lg md:flex-1">{filters}</div> : null}
  </div>
);

export default CustomTransactionsBar;
