import 'server-only';

import { cookies } from 'next/headers';

import { ASSISTANT_PANEL_COOKIE, CLOSED_VALUE } from './assistant-panel-state';

export const isAssistantPanelSavedOpen = async (): Promise<boolean> => {
  const cookieStore = await cookies();

  return cookieStore.get(ASSISTANT_PANEL_COOKIE)?.value !== CLOSED_VALUE;
};
