import { switchSplitMode } from '@/app/(protected)/(portal)/(settings)/preferences/split/lib/split-draft';
import type { IconName } from '@/lib/icon-names';
import { addMoney, subtractMoney } from '@/lib/money';
import type {
  SetupBudgetDraft,
  SetupIncomeDraft,
  SetupSplitMode,
} from '@/stores/onboarding-store';

type SetupBudgetFacts = {
  icon: IconName;
  hint?: string;
};

type SetupPlanInput = {
  splitMode: SetupSplitMode;
  budgets: SetupBudgetDraft[];
};

const SETUP_BUDGET_FACTS = new Map<string, SetupBudgetFacts>([
  ['offering', { icon: 'hand-heart' }],
  ['savings', { icon: 'piggy-bank' }],
  ['expenses', { icon: 'receipt' }],
  ['wants', { icon: 'smile' }],
  ['debts', { icon: 'hand-coins', hint: 'For paying debt. Keep it at 0% if you have none.' }],
]);

export const getSetupBudgetFacts = (budgetId: string): SetupBudgetFacts =>
  SETUP_BUDGET_FACTS.get(budgetId) ?? { icon: 'wallet' };

export const getSetupTakeHome = ({ amount, deductions }: SetupIncomeDraft): string =>
  subtractMoney(amount, addMoney(...deductions.map((row) => row.amount)));

export const toSetupPlan = (
  budgets: SetupBudgetDraft[],
  splitMode: SetupSplitMode,
  firstIncome: SetupIncomeDraft,
): SetupPlanInput => ({
  splitMode,
  budgets: switchSplitMode(budgets, splitMode, getSetupTakeHome(firstIncome)),
});

export const isDefaultSplit = (
  budgets: SetupBudgetDraft[],
  splitMode: SetupSplitMode,
  defaults: SetupBudgetDraft[],
): boolean =>
  splitMode === 'percent' &&
  budgets.length === defaults.length &&
  budgets.every(
    (budget, position) =>
      !budget.isTyped &&
      budget.id === defaults[position]?.id &&
      Number(budget.percent) === Number(defaults[position]?.percent),
  );
