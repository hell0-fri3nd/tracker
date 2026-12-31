import 'server-only';

import { cookies } from 'next/headers';

import { BUDGETS_COOKIE, COLLAPSED_VALUE, OPEN_VALUE, SIDEBAR_COOKIE } from './sidebar-state';

export const isSidebarSavedCollapsed = async (): Promise<boolean> => {
  const cookieStore = await cookies();

  return cookieStore.get(SIDEBAR_COOKIE)?.value === COLLAPSED_VALUE;
};

export const isBudgetsSavedOpen = async (): Promise<boolean> => {
  const cookieStore = await cookies();

  return cookieStore.get(BUDGETS_COOKIE)?.value === OPEN_VALUE;
};
