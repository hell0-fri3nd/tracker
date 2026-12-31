'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type SavingsErrorProps = {
  retry: () => void;
};

const SavingsError = ({ retry }: SavingsErrorProps) => (
  <CustomErrorState
    title="Could not load Savings"
    hint="Check your connection, then try again."
    onRetry={retry}
  />
);

export default SavingsError;
