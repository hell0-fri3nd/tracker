'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type OfferingErrorProps = {
  retry: () => void;
};

const OfferingError = ({ retry }: OfferingErrorProps) => (
  <CustomErrorState
    title="Could not load Offering"
    hint="Check your connection, then try again."
    onRetry={retry}
  />
);

export default OfferingError;
