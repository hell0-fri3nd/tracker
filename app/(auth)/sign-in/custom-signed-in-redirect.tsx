import { redirect } from 'next/navigation';

import { ROUTES } from '@/lib/routes';
import { getSessionUser } from '@/lib/session';

const CustomSignedInRedirect = async () => {
  const user = await getSessionUser();
  if (user) redirect(ROUTES.home);
  return null;
};

export default CustomSignedInRedirect;
