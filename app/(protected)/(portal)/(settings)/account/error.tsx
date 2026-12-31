'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type AccountErrorProps = {
  retry: () => void;
};

const AccountError = ({ retry }: AccountErrorProps) => (
  <CustomErrorState
    title="Your account did not load"
    hint="Check your internet connection, then try again."
    onRetry={retry}
  />
);

export default AccountError;
