export const ROUTES = {
  signIn: '/sign-in',
  terms: '/terms',
  privacy: '/privacy',
  onboarding: '/onboarding',
  home: '/home',
  wallets: '/wallets',
  income: '/income',
  offering: '/offering',
  savings: '/savings',
  expenses: '/expenses',
  wants: '/wants',
  debts: '/debts',
  insights: '/insights',
  payday: '/payday',
  preferences: '/preferences',
  account: '/account',
  chat: '/chat',
} as const;

export const BUDGET_ROUTES = {
  offering: ROUTES.offering,
  savings: ROUTES.savings,
  expenses: ROUTES.expenses,
  wants: ROUTES.wants,
  debts: ROUTES.debts,
} as const;

export const SETTINGS_EDITS = {
  salary: `${ROUTES.payday}?edit=salary`,
  budgets: `${ROUTES.preferences}?edit=budgets`,
} as const;
