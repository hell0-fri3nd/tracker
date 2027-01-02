import { Suspense } from 'react';
import type { Metadata } from 'next';

import CustomAppLoading from '@/components/custom/custom-app-loading';

import CustomFinishedRedirect from './custom-finished-redirect';
import CustomOnboardingFlow from './custom-onboarding-flow';

export const metadata: Metadata = { title: 'Set up your tracker' };

const OnboardingPage = () => (
  <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pt-4 md:px-8 md:pt-8">
    <Suspense fallback={<CustomAppLoading />}>
      <CustomFinishedRedirect>
        <CustomOnboardingFlow />
      </CustomFinishedRedirect>
    </Suspense>
  </main>
);

export default OnboardingPage;
