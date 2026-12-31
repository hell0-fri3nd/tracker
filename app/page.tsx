import { redirect } from 'next/navigation';

import { ROUTES } from '@/lib/routes';

const RootPage = () => redirect(ROUTES.home);

export default RootPage;
