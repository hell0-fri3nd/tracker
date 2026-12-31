import { BUDGET_ROUTES, ROUTES } from './routes';
import { SETTINGS_PAGES } from './settings-pages';

export type TrailPage = { title: string; href: string | null };

export type NavVariant = 'sidebar' | 'rail' | 'bar';

export type NavCurrent = 'page' | 'true' | undefined;

const HOME = { title: 'Home', href: ROUTES.home };

const SETTINGS: TrailPage = { title: 'Settings', href: null };

const page = (title: string, href: string): TrailPage => ({ title, href });

const TRAILS = new Map<string, TrailPage[]>([
  [ROUTES.home, [HOME]],
  [ROUTES.wallets, [page('Wallets', ROUTES.wallets)]],
  [ROUTES.income, [HOME, page('Income', ROUTES.income)]],
  [ROUTES.offering, [HOME, page('Offering', ROUTES.offering)]],
  [ROUTES.savings, [HOME, page('Savings', ROUTES.savings)]],
  [ROUTES.expenses, [HOME, page('Expenses', ROUTES.expenses)]],
  [ROUTES.wants, [HOME, page('Wants', ROUTES.wants)]],
  [ROUTES.debts, [HOME, page('Debts', ROUTES.debts)]],
  [ROUTES.insights, [page('Analytics', ROUTES.insights)]],
  [ROUTES.chat, [page('K.A.L.L.E.N', ROUTES.chat)]],
  ...SETTINGS_PAGES.map(({ href, label }): [string, TrailPage[]] => [
    href,
    [SETTINGS, page(label, href)],
  ]),
]);

const BUDGET_HREFS = new Set<string>(Object.values(BUDGET_ROUTES));

const isWithin = (href: string, pathname: string): boolean =>
  pathname === href || pathname.startsWith(`${href}/`);

export const getPageTrail = (pathname: string): TrailPage[] => TRAILS.get(pathname) ?? [];

export const isBudgetPath = (pathname: string): boolean =>
  [...BUDGET_HREFS].some((href) => isWithin(href, pathname));

const isHomeChild = (pathname: string): boolean => {
  const trail = getPageTrail(pathname);
  return trail.length > 1 && trail[0]?.href === ROUTES.home;
};

export const getNavCurrent = (href: string, pathname: string, variant: NavVariant): NavCurrent => {
  if (pathname === href) return 'page';
  if (isWithin(href, pathname)) return 'true';
  if (variant === 'bar' && href === ROUTES.home && isHomeChild(pathname)) return 'true';
  return undefined;
};
