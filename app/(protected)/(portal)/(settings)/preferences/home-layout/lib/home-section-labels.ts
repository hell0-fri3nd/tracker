import type { HomeSection } from '../schemas';

export const HOME_SECTION_LABELS = {
  today: 'Daily amount',
  budgets: 'Budgets',
  to_pay: 'Left to pay',
  latest: 'Latest transactions',
} as const satisfies Record<HomeSection, string>;
