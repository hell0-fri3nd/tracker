'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type InsightsErrorProps = {
  retry: () => void;
};

const InsightsError = ({ retry }: InsightsErrorProps) => (
  <CustomErrorState
    title="Analytics did not load"
    hint="Check your internet connection, then try again."
    onRetry={retry}
  />
);

export default InsightsError;
