import type { Budget, ProposalKind } from '../schemas';

export const BUDGET_LABELS = {
  offering: 'Offering',
  savings: 'Savings',
  expenses: 'Expenses',
  wants: 'Wants',
  debts: 'Debts',
} as const satisfies Record<Budget, string>;

export const BUDGET_CHOICES = {
  expense: ['offering', 'savings', 'expenses', 'wants', 'debts'],
  goal: ['savings', 'wants'],
  debt: [],
} as const satisfies Record<ProposalKind, readonly Budget[]>;

export const PROPOSAL_LABELS = {
  expense: { draft: 'Expense', amount: 'Amount', save: 'Save expense', saved: 'Expense saved' },
  goal: { draft: 'Goal', amount: 'Target', save: 'Save goal', saved: 'Goal saved' },
  debt: { draft: 'Debt', amount: 'Total owed', save: 'Save debt', saved: 'Debt saved' },
} as const satisfies Record<
  ProposalKind,
  { draft: string; amount: string; save: string; saved: string }
>;
