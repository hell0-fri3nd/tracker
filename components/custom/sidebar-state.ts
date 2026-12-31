export const SIDEBAR_COOKIE = 'sidebar';

export const COLLAPSED_VALUE = 'collapsed';

export const BUDGETS_COOKIE = 'sidebar-budgets';

export const OPEN_VALUE = 'open';

const ONE_YEAR_SECONDS = 31_536_000;

const saveCookie = (name: string, value: string): void => {
  document.cookie = `${name}=${value}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
};

export const saveSidebarState = (isCollapsed: boolean): void =>
  saveCookie(SIDEBAR_COOKIE, isCollapsed ? COLLAPSED_VALUE : 'expanded');

export const saveBudgetsState = (isOpen: boolean): void =>
  saveCookie(BUDGETS_COOKIE, isOpen ? OPEN_VALUE : 'closed');
