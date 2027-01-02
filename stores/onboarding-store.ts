import { create } from 'zustand';

import type { WalletIconName } from '@/lib/icon-names';

export const ONBOARDING_STEPS = ['wallets', 'sahod', 'budgets'] as const;

export type SetupWalletDraft = {
  key: string;
  name: string;
  icon: WalletIconName;
  isSavings: boolean;
  isPicked: boolean;
  isOwn: boolean;
};

export type SetupIncomeDraft = {
  day: string;
  amount: string;
  walletId: string;
  deductions: { key: string; name: string; amount: string }[];
};

export type SetupSplitMode = 'percent' | 'manual';

export type SetupBudgetDraft = {
  id: string;
  name: string;
  percent: string;
  amount: string;
  isTyped: boolean;
};

type OnboardingDraft = {
  wallets: SetupWalletDraft[];
  incomes: { first: SetupIncomeDraft; second: SetupIncomeDraft };
  hasSecond: boolean;
  splitMode: SetupSplitMode;
  budgets: SetupBudgetDraft[];
  /** The wallet each budget's money is kept in, by budget id. A missing one follows the salary's wallet. */
  budgetWallets: Record<string, string>;
};

type OnboardingStore = OnboardingDraft & {
  stepIndex: number;
  updateDraft: (changes: Partial<OnboardingDraft>) => void;
  setStepIndex: (stepIndex: number) => void;
  reset: () => void;
};

const createWallet = (name: string, icon: SetupWalletDraft['icon']): SetupWalletDraft => ({
  key: name.toLowerCase(),
  name,
  icon,
  isSavings: false,
  isPicked: false,
  isOwn: false,
});

const createIncome = (day: string): SetupIncomeDraft => ({
  day,
  amount: '',
  walletId: '',
  deductions: ['SSS', 'PhilHealth', 'Pag-IBIG', 'Withholding tax'].map((name) => ({
    key: name,
    name,
    amount: '',
  })),
});

const createBudget = (name: string, percent: string): SetupBudgetDraft => ({
  id: name.toLowerCase(),
  name,
  percent,
  amount: '',
  isTyped: false,
});

export const DEFAULT_SETUP_BUDGETS: SetupBudgetDraft[] = [
  createBudget('Offering', '10'),
  createBudget('Savings', '20'),
  createBudget('Expenses', '50'),
  createBudget('Wants', '20'),
  createBudget('Debts', '0'),
];

const INITIAL_DRAFT: OnboardingDraft = {
  wallets: [
    createWallet('BPI', 'bpi'),
    createWallet('BDO', 'bdo'),
    createWallet('MariBank', 'maribank'),
    createWallet('Maya', 'maya'),
    createWallet('GoTyme', 'gotyme'),
    createWallet('GCash', 'gcash'),
    createWallet('Cash', 'banknote'),
  ],
  incomes: { first: createIncome('15'), second: createIncome('30') },
  hasSecond: true,
  splitMode: 'percent',
  budgets: DEFAULT_SETUP_BUDGETS,
  budgetWallets: {},
};

export const useOnboardingStore = create<OnboardingStore>()((set) => ({
  ...INITIAL_DRAFT,
  stepIndex: 0,
  updateDraft: (changes) => set(changes),
  setStepIndex: (stepIndex) => set({ stepIndex }),
  reset: () => set({ ...INITIAL_DRAFT, stepIndex: 0 }),
}));
