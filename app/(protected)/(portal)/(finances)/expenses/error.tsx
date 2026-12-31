'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type ExpensesErrorProps = {
  retry: () => void;
};

const ExpensesError = ({ retry }: ExpensesErrorProps) => (
  <CustomErrorState
    title="Could not load Expenses"
    hint="Check your connection, then try again."
    onRetry={retry}
  />
);

export default ExpensesError;
