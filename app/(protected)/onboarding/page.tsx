import type { Metadata } from 'next';

import CustomOnboardingFlow from './custom-onboarding-flow';

export const metadata: Metadata = { title: 'Set up your tracker' };

const OnboardingPage = () => (
  <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pt-4 md:px-8 md:pt-8">
    <CustomOnboardingFlow />
  </main>
);

export default OnboardingPage;
