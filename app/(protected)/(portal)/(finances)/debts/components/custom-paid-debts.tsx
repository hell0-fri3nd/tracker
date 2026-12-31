import type { ReactNode } from 'react';

import CustomMoreFold from '@/components/custom/custom-more-fold';

type CustomPaidDebtsProps = {
  count: number;
  children: ReactNode;
};

const CustomPaidDebts = ({ count, children }: CustomPaidDebtsProps) => {
  if (count === 0) return null;

  return (
    <CustomMoreFold title={`${count} ${count === 1 ? 'debt' : 'debts'} paid off`}>
      <ul className="[&>li:last-child]:border-b-0">{children}</ul>
    </CustomMoreFold>
  );
};

export default CustomPaidDebts;
