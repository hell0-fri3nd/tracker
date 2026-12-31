export const SIDEBAR_COOKIE = 'sidebar';

export const COLLAPSED_VALUE = 'collapsed';

const ONE_YEAR_SECONDS = 31_536_000;

export const saveSidebarState = (isCollapsed: boolean): void => {
  const value = isCollapsed ? COLLAPSED_VALUE : 'expanded';
  document.cookie = `${SIDEBAR_COOKIE}=${value}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
};
