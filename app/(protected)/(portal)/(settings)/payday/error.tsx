'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type PaydayErrorProps = {
  retry: () => void;
};

const PaydayError = ({ retry }: PaydayErrorProps) => (
  <CustomErrorState
    title="Paydays did not load"
    hint="Check your connection, then try again."
    onRetry={retry}
  />
);

export default PaydayError;
