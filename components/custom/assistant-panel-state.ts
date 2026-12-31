export const ASSISTANT_PANEL_COOKIE = 'assistant-panel';

export const CLOSED_VALUE = 'closed';

export const ASSISTANT_TOGGLE_ID = 'assistant-panel-toggle';

export const ASSISTANT_PANEL_ID = 'assistant-panel';

const ONE_YEAR_SECONDS = 31_536_000;

export const saveAssistantPanelState = (isOpen: boolean): void => {
  const value = isOpen ? 'open' : CLOSED_VALUE;
  document.cookie = `${ASSISTANT_PANEL_COOKIE}=${value}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
};
