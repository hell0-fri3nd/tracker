import type { PlanRow } from '@/app/(protected)/(portal)/(settings)/preferences/split/lib/plan-draft';
import { switchSplitMode } from '@/app/(protected)/(portal)/(settings)/preferences/split/lib/split-draft';
import type { IconName } from '@/lib/icon-names';
import { addMoney, compareMoney, subtractMoney } from '@/lib/money';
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

// A debt needs the whole amount owed, which setup does not ask, so Debts gets no item here.
const NO_ITEM_BUDGET_ID = 'debts';

export type SetupBudgetWallet = { budgetId: string; walletId: string; amount: string };

export const hasSetupItem = (row: Pick<PlanRow, 'id' | 'pesos'>): boolean =>
  row.id !== NO_ITEM_BUDGET_ID && compareMoney(row.pesos, '0') > 0;

export const pickSetupWallet = (
  chosen: string | undefined,
  walletKeys: string[],
  salaryWalletId: string,
): string => {
  if (chosen !== undefined && walletKeys.includes(chosen)) return chosen;
  if (walletKeys.includes(salaryWalletId)) return salaryWalletId;
  return walletKeys[0] ?? '';
};

export const toSetupBudgetWallets = (
  rows: PlanRow[],
  budgetWallets: Record<string, string>,
  walletKeys: string[],
  salaryWalletId: string,
): SetupBudgetWallet[] =>
  rows.filter(hasSetupItem).map((row) => ({
    budgetId: row.id,
    walletId: pickSetupWallet(budgetWallets[row.id], walletKeys, salaryWalletId),
    amount: row.pesos,
  }));
