'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type WalletsErrorProps = {
  retry: () => void;
};

const WalletsError = ({ retry }: WalletsErrorProps) => (
  <CustomErrorState
    title="Wallets did not load"
    hint="Check your internet connection, then try again."
    onRetry={retry}
  />
);

export default WalletsError;
