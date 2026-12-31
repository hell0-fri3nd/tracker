import 'server-only';

import { cookies } from 'next/headers';

import { COLLAPSED_VALUE, SIDEBAR_COOKIE } from './sidebar-state';

export const isSidebarSavedCollapsed = async (): Promise<boolean> => {
  const cookieStore = await cookies();

  return cookieStore.get(SIDEBAR_COOKIE)?.value === COLLAPSED_VALUE;
};
