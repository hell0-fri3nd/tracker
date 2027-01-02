import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';

import { hasPreference } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { ROUTES } from '@/lib/routes';

type CustomFinishedRedirectProps = {
  children: ReactNode;
};

const CustomFinishedRedirect = async ({ children }: CustomFinishedRedirectProps) => {
  if (await hasPreference()) redirect(ROUTES.home);
  return children;
};

export default CustomFinishedRedirect;
