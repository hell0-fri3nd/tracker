'use client';

import { useState } from 'react';

import { toast } from 'sonner';

import CustomDialogActions from '@/components/custom/custom-dialog-actions';
import CustomIcon from '@/components/custom/custom-icon';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import { formatDay } from '@/lib/dates';
import { useDraftForm } from '@/lib/use-draft-form';

import { removeBudget, updatePlan } from '../actions';
import { changePlan, describeBalancing } from '../lib/balance-plan';
import { getPlanTotals, syncPlanDraft, toPlanDraft } from '../lib/plan-draft';
import { type Budget, updatePlanSchema } from '../schemas';
import CustomBudgetShareRow from './custom-budget-share-row';
import CustomNewBudget from './custom-new-budget';
import CustomPlanStatus from './custom-plan-status';
import CustomRemoveBudget from './custom-remove-budget';

type CustomBudgetsEditorProps = {
  budgets: Budget[];
  removableIds: string[];
  takeHome: string;
  startsOn: string | null;
  onDone: () => void;
};

const listIds = (budgets: Budget[]): string => budgets.map(({ id }) => id).join(' ');

const CustomBudgetsEditor = ({
  budgets,
  removableIds,
  takeHome,
  startsOn,
  onDone,
}: CustomBudgetsEditorProps) => {
  const [knownIds, setKnownIds] = useState(listIds(budgets));
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: { budgets: toPlanDraft(budgets) },
    schema: updatePlanSchema,
    action: updatePlan,
    onSaved: () => {
      toast.success('Budgets saved', {
        description: startsOn
          ? `Your changes start on ${formatDay(startsOn)}. This pay period stays the same.`
          : 'Your changes start on the next payday.',
      });
      onDone();
    },
  });
  if (knownIds !== listIds(budgets)) {
    setKnownIds(listIds(budgets));
    change({ budgets: syncPlanDraft(draft.budgets, budgets) });
  }
  const mainId = budgets.find(({ isDaily }) => isDaily)?.id;
  const totals = getPlanTotals(draft.budgets, takeHome);
  const balancing = describeBalancing(draft.budgets, mainId);

  return (
    <form noValidate className="flex min-w-0 flex-col gap-3" onSubmit={handleSubmit}>
      <CustomPlanStatus totals={totals} takeHome={takeHome} />
      <ul className="flex flex-col gap-2">
        {totals.rows.map((row, position) => (
          <CustomBudgetShareRow
            key={row.id}
            row={row}
            icon={
              <CustomIcon
                name={budgets.find(({ id }) => id === row.id)?.icon ?? 'wallet'}
                size={24}
              />
            }
            errors={{
              name: errors[`budgets.${position}.name`],
              percent: errors[`budgets.${position}.percent`],
              amount: errors[`budgets.${position}.amount`],
            }}
            action={
              removableIds.includes(row.id) && budgets.length > 1 ? (
                <CustomRemoveBudget id={row.id} name={row.name} action={removeBudget} />
              ) : null
            }
            onChange={(changes) =>
              change({
                budgets: changePlan(draft.budgets, { id: row.id, changes }, takeHome, mainId),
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
      <CustomDialogActions>
        <CustomNewBudget />
        <div className="min-w-0 flex-1">
          <CustomSubmitButton label="Save budgets" isPending={isPending} />
        </div>
      </CustomDialogActions>
    </form>
  );
};

export default CustomBudgetsEditor;
