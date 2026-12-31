'use client';

import CustomErrorState from '@/components/custom/custom-error-state';

type OnboardingErrorProps = {
  retry: () => void;
};

const OnboardingError = ({ retry }: OnboardingErrorProps) => (
  <main className="mx-auto w-full max-w-xl px-4 py-6 md:px-8 md:py-10 lg:max-w-5xl">
    <CustomErrorState
      title="The setup did not load"
      hint="Check your internet connection, then try again."
      onRetry={retry}
    />
  </main>
);

export default OnboardingError;
