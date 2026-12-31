'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type PreferencesErrorProps = {
  retry: () => void;
};

const PreferencesError = ({ retry }: PreferencesErrorProps) => (
  <CustomErrorState
    title="Preferences did not load"
    hint="Check your internet connection, then try again."
    onRetry={retry}
  />
);

export default PreferencesError;
