import { getBudgetRoute, ROUTES, TRANSACTION_VIEWS } from './routes';

export type TrailPage = { title: string; href: string };

const HOME = { title: 'Home', href: ROUTES.home };
const TRANSACTIONS = { title: 'Transactions', href: ROUTES.transactions };
const BUDGETS = { title: 'Budgets', href: TRANSACTION_VIEWS.budgets };
const ANALYTICS = { title: 'Analytics', href: ROUTES.insights };
const SETTINGS = { title: 'Settings', href: ROUTES.settings };
const WALLETS = { title: 'Wallets', href: ROUTES.wallets };
const ADD_EXPENSE = { title: 'Add expense', href: ROUTES.newExpense };

const TRAILS = new Map<string, TrailPage[]>([
  [HOME.href, [HOME]],
  [TRANSACTIONS.href, [TRANSACTIONS]],
  [ANALYTICS.href, [ANALYTICS]],
  [SETTINGS.href, [SETTINGS]],
  [WALLETS.href, [SETTINGS, WALLETS]],
  [ADD_EXPENSE.href, [TRANSACTIONS, ADD_EXPENSE]],
]);

export const getPageTrail = (pathname: string, budgetNames: string[]): TrailPage[] => {
  const trail = TRAILS.get(pathname);
  if (trail) return trail;
  const name = budgetNames.find((budgetName) => getBudgetRoute(budgetName) === pathname);
  return name ? [TRANSACTIONS, BUDGETS, { title: name, href: pathname }] : [];
};

export const isNavItemActive = (href: string, pathname: string): boolean => {
  const [root] = TRAILS.get(pathname) ?? [];
  return root ? root.href === href : pathname.startsWith(`${href}/`);
};
