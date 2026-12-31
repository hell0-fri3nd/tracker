import type { ReactNode } from 'react';

import CustomMoreFold from './custom-more-fold';

type CustomBudgetHistoryProps = {
  count: number;
  children: ReactNode;
};

const CustomBudgetHistory = ({ count, children }: CustomBudgetHistoryProps) => {
  if (count === 0) return null;

  return (
    <CustomMoreFold
      title={`${count} ${count === 1 ? 'transaction' : 'transactions'} this pay period`}
      isWide
    >
      <div className="pb-1">{children}</div>
    </CustomMoreFold>
  );
};

export default CustomBudgetHistory;
