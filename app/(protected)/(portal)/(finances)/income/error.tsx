'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type IncomeErrorProps = {
  retry: () => void;
};

const IncomeError = ({ retry }: IncomeErrorProps) => (
  <CustomErrorState
    title="Income did not load"
    hint="Check your connection, then try again."
    onRetry={retry}
  />
);

export default IncomeError;
