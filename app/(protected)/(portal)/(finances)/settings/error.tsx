'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type SettingsErrorProps = {
  retry: () => void;
};

const SettingsError = ({ retry }: SettingsErrorProps) => (
  <CustomErrorState
    title="Settings did not load"
    hint="Check your internet connection, then try again."
    onRetry={retry}
  />
);

export default SettingsError;
