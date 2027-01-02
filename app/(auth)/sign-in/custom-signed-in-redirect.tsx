import { redirect } from 'next/navigation';

import { hasPreference } from '@/app/(protected)/(portal)/(settings)/preferences/interface';

import { ROUTES } from '@/lib/routes';
import { getSessionUser } from '@/lib/session';

const CustomSignedInRedirect = async () => {
  const user = await getSessionUser();
  if (user) redirect((await hasPreference()) ? ROUTES.home : ROUTES.onboarding);
  return null;
};

export default CustomSignedInRedirect;
