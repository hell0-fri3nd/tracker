'use client';

import { useState } from 'react';

import { toast } from 'sonner';

import CustomDialogActions from '@/components/custom/custom-dialog-actions';
import CustomDivisionBar from '@/components/custom/custom-division-bar';
import CustomIcon from '@/components/custom/custom-icon';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import { compareMoney, formatPeso } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import { updateSplit } from '../actions';
import { describeBalancing, getBalancingId } from '../lib/balance-plan';
import { formatPaydayLabel } from '../lib/payday-label';
import { getPlanTotals, type PlanDraftRow } from '../lib/plan-draft';
import {
  changeSplitRow,
  switchSplitMode,
  toBarShape,
  toSplitDraft,
  toSplitInput,
} from '../lib/split-draft';
import { type Budget, splitDraftSchema, splitFormSchema, type SplitMode } from '../schemas';
import CustomBudgetShareRow from './custom-budget-share-row';
import CustomPlanStatus from './custom-plan-status';
import CustomSplitMode from './custom-split-mode';

type CustomSplitEditorProps = {
  budgets: Budget[];
  mode: SplitMode;
  takeHome: string;
  startsOn: string | null;
  onDone: () => void;
};

type Adjusted = { id: string; key: number; message: string };

const OVER_HINT =
  'Your budgets add up to more than your take-home pay. You can save now and fix them later.';

const CustomSplitEditor = ({ budgets, mode, takeHome, startsOn, onDone }: CustomSplitEditorProps) => {
  const [adjusted, setAdjusted] = useState<Adjusted | null>(null);
  const startLine = startsOn
    ? `Changes start on your next payday, ${formatPaydayLabel(startsOn)}. This pay period stays the same.`
    : 'Changes start on your next payday. This pay period stays the same.';
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: { mode, budgets: toSplitDraft(budgets, mode, takeHome) },
    schema: splitDraftSchema,
    action: (input) => {
      const parsed = splitFormSchema.parse(input);
      return updateSplit(toSplitInput(parsed.budgets, parsed.mode, takeHome));
    },
    onSaved: () => {
      toast.success('Budgets saved', {
        description: startsOn
          ? `Your changes start on ${formatPaydayLabel(startsOn)}. This pay period stays the same.`
          : 'Your changes start on the next payday.',
      });
      onDone();
    },
  });
  const mainId = budgets.find(({ isDaily }) => isDaily)?.id;
  const totals = getPlanTotals(draft.budgets, takeHome);
  const balancing = describeBalancing(draft.budgets, mainId, draft.mode);
  const hasTakeHome = compareMoney(takeHome, '0') > 0;
  const iconOf = (id: string) => budgets.find((budget) => budget.id === id)?.icon ?? 'wallet';

  const handleRowChange = (row: PlanDraftRow, changes: Partial<PlanDraftRow>) => {
    const next = changeSplitRow(draft.budgets, draft.mode, { id: row.id, changes }, takeHome, mainId);
    change({ mode: next.mode, budgets: next.budgets });
    const balancedId = getBalancingId(draft.budgets, row.id, mainId);
    const balanced = getPlanTotals(next.budgets, takeHome).rows.find(({ id }) => id === balancedId);
    if (!balanced) return;
    const value = next.mode === 'manual' ? formatPeso(balanced.pesos) : `${balanced.share}%`;
    const switched = next.mode === draft.mode ? '' : 'Switched to Manual. ';
    setAdjusted({
      id: balanced.id,
      key: (adjusted?.key ?? 0) + 1,
      message: `${switched}${balanced.name} changed to ${value}.`,
    });
  };

  return (
    <form noValidate className="flex min-w-0 flex-col gap-6" onSubmit={handleSubmit}>
      <CustomSplitMode
        value={draft.mode}
        onChange={(nextMode) =>
          change({ mode: nextMode, budgets: switchSplitMode(draft.budgets, nextMode, takeHome) })
        }
      />
      <div className="flex min-w-0 flex-col gap-3">
        <CustomPlanStatus
          totals={totals}
          takeHome={takeHome}
          dayLabel={startsOn ? formatPaydayLabel(startsOn) : undefined}
        />
        <CustomDivisionBar {...toBarShape(totals.rows)} hasLegend={false} hasEndMark isTall />
        <ul className="flex flex-col gap-2">
          {totals.rows.map((row, position) => (
            <CustomBudgetShareRow
              key={row.id}
              row={row}
              icon={<CustomIcon name={iconOf(row.id)} size={24} />}
              errors={{
                percent: errors[`budgets.${position}.percent`],
                amount: errors[`budgets.${position}.amount`],
              }}
              adjustedKey={adjusted?.id === row.id ? adjusted.key : undefined}
              isPesosUnknown={!hasTakeHome && draft.mode === 'percent'}
              onChange={(changes) => handleRowChange(row, changes)}
            />
          ))}
        </ul>
        <p aria-live="polite" className="sr-only">
          {adjusted?.message}
        </p>
        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
          {totals.isOver ? <p className="text-warning">{OVER_HINT}</p> : null}
          {balancing ? <p>{balancing}</p> : null}
          {draft.mode === 'manual' ? <p>The same pesos are used for every payday.</p> : null}
          <p>{startLine}</p>
        </div>
        {errors.budgets ? (
          <p role="alert" className="text-sm text-destructive">
            {errors.budgets}
          </p>
        ) : null}
      </div>
      <CustomDialogActions>
        <div className="min-w-0 flex-1">
          <CustomSubmitButton label="Save budgets" isPending={isPending} />
        </div>
      </CustomDialogActions>
    </form>
  );
};

export default CustomSplitEditor;
