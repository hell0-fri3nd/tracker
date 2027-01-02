'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { ChevronLeft } from 'lucide-react';
import { flushSync } from 'react-dom';
import { toast } from 'sonner';

import CustomIncomeStep from '@/app/(protected)/(portal)/(finances)/income/incomes/components/custom-income-step';
import CustomWalletsStep from '@/app/(protected)/(portal)/(finances)/wallets/components/custom-wallets-step';
import { getPlanTotals } from '@/app/(protected)/(portal)/(settings)/preferences/split/lib/plan-draft';
import CustomAppLoading from '@/components/custom/custom-app-loading';
import CustomLogo from '@/components/custom/custom-logo';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import { Button } from '@/components/ui/button';
import { ACTION_ERROR_TOAST, callAction } from '@/lib/action-result';
import { keepUneditedErrors, pickFieldErrors } from '@/lib/field-errors';
import { focusFirstInvalid } from '@/lib/form';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { ONBOARDING_STEPS, useOnboardingStore } from '@/stores/onboarding-store';

import { finishSetup } from './actions';
import CustomBudgetsStep from './custom-budgets-step';
import { getSetupTakeHome, toSetupBudgetWallets, toSetupPlan } from './setup-budgets';
import { SETUP_FIELD_BY_STEP, sortSetupErrors } from './setup-errors';

const COPY = {
  wallets: {
    title: 'Choose your wallets',
    hint: 'Pick every bank, e-wallet or cash you use. This is where your salary comes in, where you spend from, and where your savings stay.',
  },
  sahod: {
    title: 'Your salary',
    hint: 'You can change these details at any time.',
  },
  budgets: {
    title: 'Split your salary',
    hint: 'Every payday, your salary is divided into these five budgets. Change any percent or peso amount to fit your needs.',
  },
} as const satisfies Record<(typeof ONBOARDING_STEPS)[number], { title: string; hint: string }>;

const LAST_STEP_INDEX = ONBOARDING_STEPS.length - 1;

type SetupFailure = {
  sent: unknown;
  fieldErrors: Record<string, string>;
};

const CustomOnboardingFlow = () => {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [failure, setFailure] = useState<SetupFailure | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isFinished, setIsFinished] = useState(false);
  const stepIndex = useOnboardingStore((state) => Math.min(state.stepIndex, LAST_STEP_INDEX));
  const setStepIndex = useOnboardingStore((state) => state.setStepIndex);
  const reset = useOnboardingStore((state) => state.reset);
  const wallets = useOnboardingStore((state) => state.wallets);
  const incomes = useOnboardingStore((state) => state.incomes);
  const hasSecond = useOnboardingStore((state) => state.hasSecond);
  const budgets = useOnboardingStore((state) => state.budgets);
  const splitMode = useOnboardingStore((state) => state.splitMode);
  const budgetWallets = useOnboardingStore((state) => state.budgetWallets);
  const step = ONBOARDING_STEPS[stepIndex] ?? 'wallets';
  const isLast = stepIndex === LAST_STEP_INDEX;
  const pickedWallets = wallets.filter(({ isPicked }) => isPicked);
  const setup = {
    wallets: pickedWallets,
    incomes: hasSecond ? [incomes.first, incomes.second] : [incomes.first],
    plan: toSetupPlan(budgets, splitMode, incomes.first),
    budgetWallets: toSetupBudgetWallets(
      getPlanTotals(budgets, getSetupTakeHome(incomes.first)).rows,
      budgetWallets,
      pickedWallets.map(({ key }) => key),
      incomes.first.walletId,
    ),
  };
  // Clear the drafts only once this screen is gone, so step 1 never shows while home loads.
  useEffect(() => () => {
    if (isFinished) reset();
  }, [isFinished, reset]);

  const serverErrors = failure ? keepUneditedErrors(failure.fieldErrors, failure.sent, setup) : {};
  const stepErrors = pickFieldErrors(serverErrors, SETUP_FIELD_BY_STEP[step]);

  const goTo = (index: number) => {
    flushSync(() => setStepIndex(index));
    window.scrollTo(0, 0);
    titleRef.current?.focus();
    if (rootRef.current) focusFirstInvalid(rootRef.current);
  };

  const handleComplete = () => {
    if (!isLast) {
      goTo(stepIndex + 1);
      return;
    }
    startTransition(async () => {
      const result = await callAction(finishSetup, setup);
      if (!result.ok) {
        const sorted = sortSetupErrors(result.error, result.fieldErrors);
        flushSync(() => setFailure({ sent: setup, fieldErrors: result.fieldErrors ?? {} }));
        if (sorted.stepIndex !== null) goTo(sorted.stepIndex);
        if (sorted.toast) {
          toast.error(sorted.toast, { id: ACTION_ERROR_TOAST, duration: Infinity });
          return;
        }
        toast.dismiss(ACTION_ERROR_TOAST);
        return;
      }
      toast.dismiss(ACTION_ERROR_TOAST);
      toast.success('Setup saved', { description: 'Add an expense when you spend.' });
      setIsFinished(true);
      router.push(ROUTES.home);
    });
  };

  if (isFinished) return <CustomAppLoading />;

  const actions = (
    <div className="sticky bottom-0 mt-auto flex gap-3 bg-background py-4">
      {stepIndex > 0 ? (
        <Button
          type="button"
          variant="outline"
          aria-label="Back"
          disabled={isPending}
          className="size-12 shrink-0 border-input"
          onClick={() => goTo(stepIndex - 1)}
        >
          <ChevronLeft aria-hidden="true" className="size-6" />
        </Button>
      ) : null}
      <div className="min-w-0 flex-1">
        <CustomSubmitButton label={isLast ? 'Finish setup' : 'Continue'} isPending={isPending} />
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className="flex flex-1 flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <CustomLogo size={36} />
          <p className="text-sm text-muted-foreground">
            Step {stepIndex + 1} of {ONBOARDING_STEPS.length}
          </p>
        </div>
        <div aria-hidden="true" className="flex gap-1">
          {ONBOARDING_STEPS.map((name, position) => (
            <span
              key={name}
              className={cn('h-1.5 flex-1 rounded-full', position <= stepIndex ? 'bg-brand' : 'bg-muted')}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="text-2xl font-semibold tracking-tight text-balance outline-none"
        >
          {COPY[step].title}
        </h1>
        <p className="text-base text-muted-foreground">{COPY[step].hint}</p>
      </div>
      {step === 'wallets' ? (
        <CustomWalletsStep serverErrors={stepErrors} onComplete={handleComplete}>{actions}</CustomWalletsStep>
      ) : null}
      {step === 'sahod' ? (
        <CustomIncomeStep serverErrors={stepErrors} onComplete={handleComplete}>{actions}</CustomIncomeStep>
      ) : null}
      {step === 'budgets' ? (
        <CustomBudgetsStep serverErrors={stepErrors} onComplete={handleComplete}>{actions}</CustomBudgetsStep>
      ) : null}
    </div>
  );
};

export default CustomOnboardingFlow;
