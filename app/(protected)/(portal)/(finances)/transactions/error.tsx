'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type TransactionsErrorProps = {
  retry: () => void;
};

const TransactionsError = ({ retry }: TransactionsErrorProps) => (
  <CustomErrorState
    title="Transactions did not load"
    hint="Check your internet connection, then try again."
    onRetry={retry}
  />
);

export default TransactionsError;
