'use client';

import type { ReactNode } from 'react';

import CustomPlanStatus from '@/app/(protected)/(portal)/(settings)/preferences/split/components/custom-plan-status';
import CustomSplitMode from '@/app/(protected)/(portal)/(settings)/preferences/split/components/custom-split-mode';
import { describeBalancing } from '@/app/(protected)/(portal)/(settings)/preferences/split/lib/balance-plan';
import { getPlanTotals } from '@/app/(protected)/(portal)/(settings)/preferences/split/lib/plan-draft';
import {
  changeSplitRow,
  switchSplitMode,
  toBarShape,
} from '@/app/(protected)/(portal)/(settings)/preferences/split/lib/split-draft';
import { setupPlanSchema } from '@/app/(protected)/(portal)/(settings)/preferences/split/schemas';
import CustomDivisionBar from '@/components/custom/custom-division-bar';
import CustomTextButton from '@/components/custom/custom-text-button';
import { compareMoney } from '@/lib/money';
import { formatOrdinal } from '@/lib/paydays';
import { useStepForm } from '@/lib/use-step-form';
import {
  DEFAULT_SETUP_BUDGETS,
  type SetupSplitMode,
  useOnboardingStore,
} from '@/stores/onboarding-store';

import CustomSetupBudgetShare from './custom-setup-budget-share';
import {
  getSetupTakeHome,
  hasSetupItem,
  isDefaultSplit,
  pickSetupWallet,
  toSetupPlan,
} from './setup-budgets';

const MAIN_BUDGET_ID = 'expenses';

const SECOND_PAYDAY_NOTE = {
  percent: 'The same percentages split your payday on the',
  manual: 'The same pesos go to each budget on your payday on the',
} as const satisfies Record<SetupSplitMode, string>;

type CustomBudgetsStepProps = {
  serverErrors?: Record<string, string>;
  onComplete: () => void;
  children: ReactNode;
};

const CustomBudgetsStep = ({ serverErrors, onComplete, children }: CustomBudgetsStepProps) => {
  const budgets = useOnboardingStore((state) => state.budgets);
  const splitMode = useOnboardingStore((state) => state.splitMode);
  const incomes = useOnboardingStore((state) => state.incomes);
  const hasSecond = useOnboardingStore((state) => state.hasSecond);
  const setupWallets = useOnboardingStore((state) => state.wallets);
  const budgetWallets = useOnboardingStore((state) => state.budgetWallets);
  const updateDraft = useOnboardingStore((state) => state.updateDraft);
  const walletOptions = setupWallets
    .filter(({ isPicked }) => isPicked)
    .map(({ key, name, icon }) => ({ value: key, label: name || 'My own', icon }));
  const walletKeys = walletOptions.map(({ value }) => value);
  const { errors, handleSubmit } = useStepForm({
    schema: setupPlanSchema,
    value: toSetupPlan(budgets, splitMode, incomes.first),
    serverErrors,
    onComplete,
  });
  const takeHome = getSetupTakeHome(incomes.first);
  const isPaydayDifferent =
    hasSecond && compareMoney(takeHome, getSetupTakeHome(incomes.second)) !== 0;
  const totals = getPlanTotals(budgets, takeHome);
  const bar = toBarShape(totals.rows);
  const balancing = describeBalancing(budgets, MAIN_BUDGET_ID, splitMode);
  const isDefault = isDefaultSplit(budgets, splitMode, DEFAULT_SETUP_BUDGETS);

  const handleModeChange = (mode: SetupSplitMode) =>
    updateDraft({ splitMode: mode, budgets: switchSplitMode(budgets, mode, takeHome) });

  return (
    <form noValidate className="flex flex-1 flex-col gap-6" onSubmit={handleSubmit}>
      <CustomSplitMode value={splitMode} onChange={handleModeChange} />
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <CustomPlanStatus
            totals={totals}
            takeHome={takeHome}
            dayLabel={
              isPaydayDifferent ? `on the ${formatOrdinal(Number(incomes.first.day))}` : undefined
            }
          />
          <CustomDivisionBar
            parts={bar.parts}
            rest={bar.rest}
            over={bar.over}
            hasLegend={false}
            hasEndMark
          />
          {isPaydayDifferent ? (
            <p className="text-sm text-muted-foreground">
              {SECOND_PAYDAY_NOTE[splitMode]} {formatOrdinal(Number(incomes.second.day))}.
            </p>
          ) : null}
        </div>
        <ul className="flex flex-col gap-2">
          {totals.rows.map((row, position) => (
            <CustomSetupBudgetShare
              key={row.id}
              row={row}
              mode={splitMode}
              errors={{
                percent: errors[`budgets.${position}.percent`],
                amount: errors[`budgets.${position}.amount`],
              }}
              wallet={
                hasSetupItem(row)
                  ? {
                      value: pickSetupWallet(
                        budgetWallets[row.id],
                        walletKeys,
                        incomes.first.walletId,
                      ),
                      options: walletOptions,
                      onChange: (walletId) =>
                        updateDraft({ budgetWallets: { ...budgetWallets, [row.id]: walletId } }),
                    }
                  : undefined
              }
              onChange={(changes) => {
                const next = changeSplitRow(
                  budgets,
                  splitMode,
                  { id: row.id, changes },
                  takeHome,
                  MAIN_BUDGET_ID,
                );
                updateDraft({ splitMode: next.mode, budgets: next.budgets });
              }}
            />
          ))}
        </ul>
        {balancing ? <p className="text-sm text-muted-foreground">{balancing}</p> : null}
        {errors.budgets ? (
          <p role="alert" className="text-sm text-destructive">
            {errors.budgets}
          </p>
        ) : null}
        {isDefault ? null : (
          <CustomTextButton
            className="self-start"
            onClick={() => updateDraft({ splitMode: 'percent', budgets: DEFAULT_SETUP_BUDGETS })}
          >
            Use the default percentages
          </CustomTextButton>
        )}
      </div>
      {children}
    </form>
  );
};

export default CustomBudgetsStep;
