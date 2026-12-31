'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type DebtsErrorProps = {
  retry: () => void;
};

const DebtsError = ({ retry }: DebtsErrorProps) => (
  <CustomErrorState
    title="Could not load Debts"
    hint="Check your connection, then try again."
    onRetry={retry}
  />
);

export default DebtsError;
