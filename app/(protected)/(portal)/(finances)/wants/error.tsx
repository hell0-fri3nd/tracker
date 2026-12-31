'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type WantsErrorProps = {
  retry: () => void;
};

const WantsError = ({ retry }: WantsErrorProps) => (
  <CustomErrorState
    title="Could not load Wants"
    hint="Check your connection, then try again."
    onRetry={retry}
  />
);

export default WantsError;
