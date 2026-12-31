import 'server-only';

import { addMoney } from '@/lib/money';

import { type BudgetSplits, preferenceService, type Queryable } from '../service';
import {
  BUDGET_KEYS,
  type Budget,
  type BudgetKey,
  type SetupPlan,
  type SplitMode,
  type UpdateSplit,
} from './schemas';

type FixedBudget = Pick<Budget, 'name' | 'icon' | 'list' | 'isDaily'>;

const FIXED_BUDGETS = {
  offering: { name: 'Offering', icon: 'hand-heart', list: 'deductions', isDaily: false },
  savings: { name: 'Savings', icon: 'piggy-bank', list: 'additions', isDaily: false },
  expenses: { name: 'Expenses', icon: 'receipt', list: 'deductions', isDaily: true },
  wants: { name: 'Wants', icon: 'smile', list: 'deductions', isDaily: false },
  debts: { name: 'Debts', icon: 'hand-coins', list: 'deductions', isDaily: false },
} as const satisfies Record<BudgetKey, FixedBudget>;

type Share = { id: BudgetKey; percent: number | null; amount: string | null };

const toBudget = (key: BudgetKey, mode: SplitMode, split: string): Budget => ({
  id: key,
  ...FIXED_BUDGETS[key],
  percent: mode === 'percent' ? Number(split) : null,
  amount: mode === 'manual' ? addMoney(split) : null,
});

const toBudgets = (mode: SplitMode, splits: BudgetSplits): Budget[] =>
  BUDGET_KEYS.map((key) => toBudget(key, mode, splits[key]));

const toSplit = (mode: SplitMode, share: Share | undefined): string => {
  if (mode === 'manual') return addMoney(share?.amount ?? '0');
  return String(share?.percent ?? 0);
};

const toSplits = (mode: SplitMode, shares: Share[]): BudgetSplits => {
  const byKey = new Map(shares.map((share) => [share.id, share]));
  return {
    offering: toSplit(mode, byKey.get('offering')),
    savings: toSplit(mode, byKey.get('savings')),
    expenses: toSplit(mode, byKey.get('expenses')),
    wants: toSplit(mode, byKey.get('wants')),
    debts: toSplit(mode, byKey.get('debts')),
  };
};

export const planService = {
  list: async (): Promise<Budget[]> => {
    const { splitMode, splits } = await preferenceService.get();
    return toBudgets(splitMode, splits);
  },

  getMode: async (): Promise<SplitMode> => (await preferenceService.get()).splitMode,

  update: async ({ mode, budgets }: UpdateSplit): Promise<void> =>
    preferenceService.updateSplit(mode, toSplits(mode, budgets)),

  preview: ({ splitMode, budgets }: SetupPlan): Map<BudgetKey, Budget> => {
    const created = toBudgets(splitMode, toSplits(splitMode, budgets));
    return new Map(created.map((budget) => [budget.id, budget]));
  },

  create: async ({ splitMode, budgets }: SetupPlan, client?: Queryable): Promise<void> =>
    preferenceService.create({ splitMode, splits: toSplits(splitMode, budgets) }, client),
};
