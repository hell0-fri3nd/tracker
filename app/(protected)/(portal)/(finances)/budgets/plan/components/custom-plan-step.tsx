'use client';

import type { ReactNode } from 'react';

import { Plus, Trash2 } from 'lucide-react';

import CustomIcon from '@/components/custom/custom-icon';
import CustomTextButton from '@/components/custom/custom-text-button';
import { Button } from '@/components/ui/button';
import { createId } from '@/lib/id';
import { addMoney, subtractMoney } from '@/lib/money';
import { useStepForm } from '@/lib/use-step-form';
import { useOnboardingStore } from '@/stores/onboarding-store';

import { changePlan, describeBalancing } from '../lib/balance-plan';
import { getPlanTotals } from '../lib/plan-draft';
import { getSetupBudgetIcon, isSetupBudget } from '../lib/setup-budget-icon';
import { setupPlanSchema } from '../schemas';
import CustomBudgetShareRow from './custom-budget-share-row';
import CustomPlanStatus from './custom-plan-status';

const MAIN_BUDGET_ID = 'expenses';

type CustomPlanStepProps = {
  serverErrors?: Record<string, string>;
  onComplete: () => void;
  children: ReactNode;
};

const CustomPlanStep = ({ serverErrors, onComplete, children }: CustomPlanStepProps) => {
  const budgets = useOnboardingStore((state) => state.budgets);
  const { amount, deductions } = useOnboardingStore((state) => state.incomes.first);
  const updateDraft = useOnboardingStore((state) => state.updateDraft);
  const { errors, handleSubmit } = useStepForm({
    schema: setupPlanSchema,
    value: { budgets },
    serverErrors,
    onComplete,
  });
  const takeHome = subtractMoney(amount, addMoney(...deductions.map((row) => row.amount)));
  const totals = getPlanTotals(budgets, takeHome);
  const balancing = describeBalancing(budgets, MAIN_BUDGET_ID);

  const handleAdd = () =>
    updateDraft({
      budgets: [...budgets, { id: createId(), name: '', percent: '0', amount: '', isTyped: false }],
    });

  const handleRemove = (budgetId: string) => {
    const cleared = changePlan(
      budgets,
      { id: budgetId, changes: { percent: '0', isTyped: false } },
      takeHome,
      MAIN_BUDGET_ID,
    );
    updateDraft({ budgets: cleared.filter(({ id }) => id !== budgetId) });
  };

  return (
    <form noValidate className="flex flex-1 flex-col gap-3" onSubmit={handleSubmit}>
      <CustomPlanStatus totals={totals} takeHome={takeHome} />
      <ul className="flex flex-col gap-2">
        {totals.rows.map((row, position) => (
          <CustomBudgetShareRow
            key={row.id}
            row={row}
            icon={<CustomIcon name={getSetupBudgetIcon(row.id)} size={24} />}
            hasPhoneIcon
            action={
              isSetupBudget(row.id) ? null : (
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`Remove ${row.name || 'new budget'}`}
                  className="-mr-2 size-12 shrink-0"
                  onClick={() => handleRemove(row.id)}
                >
                  <Trash2 aria-hidden="true" className="size-6" />
                </Button>
              )
            }
            errors={{
              name: errors[`budgets.${position}.name`],
              percent: errors[`budgets.${position}.percent`],
              amount: errors[`budgets.${position}.amount`],
            }}
            onChange={(changes) =>
              updateDraft({
                budgets: changePlan(budgets, { id: row.id, changes }, takeHome, MAIN_BUDGET_ID),
              })
            }
          />
        ))}
      </ul>
      {balancing ? <p className="text-sm text-muted-foreground">{balancing}</p> : null}
      {errors.budgets ? (
        <p role="alert" className="text-sm text-destructive">
          {errors.budgets}
        </p>
      ) : null}
      <CustomTextButton className="self-start" onClick={handleAdd}>
        <Plus aria-hidden="true" className="size-5" />
        Add budget
      </CustomTextButton>
      {children}
    </form>
  );
};

export default CustomPlanStep;
