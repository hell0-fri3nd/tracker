import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';

import { hasPreference } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { ROUTES } from '@/lib/routes';

type CustomOnboardingGateProps = {
  children: ReactNode;
};

const CustomOnboardingGate = async ({ children }: CustomOnboardingGateProps) => {
  if (!(await hasPreference())) redirect(ROUTES.onboarding);
  return children;
};

export default CustomOnboardingGate;
