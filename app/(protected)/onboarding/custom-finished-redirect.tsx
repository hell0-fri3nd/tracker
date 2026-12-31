import { redirect } from 'next/navigation';

import { hasPreference } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { ROUTES } from '@/lib/routes';

const CustomFinishedRedirect = async () => {
  if (await hasPreference()) redirect(ROUTES.home);
  return null;
};

export default CustomFinishedRedirect;
