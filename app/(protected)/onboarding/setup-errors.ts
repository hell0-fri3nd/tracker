import { ONBOARDING_STEPS } from '@/stores/onboarding-store';

type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export const SETUP_FIELD_BY_STEP = {
  wallets: 'wallets',
  sahod: 'incomes',
  'budget-wallets': 'budgetWallets',
  budgets: 'plan',
} as const satisfies Record<OnboardingStep, string>;

const SHOWN_PATHS = [
  /^wallets(\.\d+\.\w+)?$/,
  /^incomes\.\d\.(day|amount|walletId)$/,
  /^incomes\.\d\.deductions(\.\d+\.(name|amount))?$/,
  /^plan\.budgets(\.\d+\.(name|percent|amount))?$/,
  /^budgetWallets(\.\d+\.walletId)?$/,
];

type SetupErrors = {
  stepIndex: number | null;
  toast: string | null;
};

const findStepIndex = (path: string): number =>
  ONBOARDING_STEPS.findIndex((step) => {
    const field = SETUP_FIELD_BY_STEP[step];
    return path === field || path.startsWith(`${field}.`);
  });

export const sortSetupErrors = (
  error: string,
  fieldErrors: Record<string, string> = {},
): SetupErrors => {
  const entries = Object.entries(fieldErrors);
  if (entries.length === 0) return { stepIndex: null, toast: error };
  const stepIndexes = entries
    .map(([path]) => findStepIndex(path))
    .filter((index) => index !== -1);
  const hidden = entries.find(([path]) => !SHOWN_PATHS.some((shown) => shown.test(path)));
  return {
    stepIndex: stepIndexes.length > 0 ? Math.min(...stepIndexes) : null,
    toast: hidden ? hidden[1] : null,
  };
};
