import type { IconName } from '@/lib/icon-names';

const SETUP_ICONS = new Map<string, IconName>([
  ['offering', 'hand-heart'],
  ['savings', 'piggy-bank'],
  ['expenses', 'receipt'],
  ['wants', 'smile'],
]);

export const getSetupBudgetIcon = (budgetId: string): IconName =>
  SETUP_ICONS.get(budgetId) ?? 'wallet';

export const isSetupBudget = (budgetId: string): boolean => SETUP_ICONS.has(budgetId);
