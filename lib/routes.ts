import { toSlug } from './slug';

export const ROUTES = {
  signIn: '/sign-in',
  terms: '/terms',
  privacy: '/privacy',
  onboarding: '/onboarding',
  home: '/home',
  transactions: '/transactions',
  newExpense: '/transactions/new',
  wallets: '/wallets',
  insights: '/insights',
  settings: '/settings',
} as const;

export const TRANSACTION_VIEWS = {
  logs: ROUTES.transactions,
  paydays: `${ROUTES.transactions}?view=paydays`,
  budgets: `${ROUTES.transactions}?view=budgets`,
} as const;

export const SETTINGS_EDITS = {
  salary: `${ROUTES.settings}?edit=salary`,
  budgets: `${ROUTES.settings}?edit=budgets`,
} as const;

export const getBudgetRoute = (name: string): string =>
  `${ROUTES.transactions}/${encodeURIComponent(toSlug(name))}`;
