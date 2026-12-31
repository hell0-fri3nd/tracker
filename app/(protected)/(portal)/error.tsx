'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type PortalErrorProps = {
  retry: () => void;
};

const PortalError = ({ retry }: PortalErrorProps) => (
  <CustomErrorState
    title="This page did not load"
    hint="Check your internet connection, then try again."
    onRetry={retry}
  />
);

export default PortalError;
