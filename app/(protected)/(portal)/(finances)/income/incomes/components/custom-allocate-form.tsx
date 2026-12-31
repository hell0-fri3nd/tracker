'use client';

import { useId, useState } from 'react';

import { toast } from 'sonner';

import CustomDialogActions from '@/components/custom/custom-dialog-actions';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTextButton from '@/components/custom/custom-text-button';
import { formatDay } from '@/lib/dates';
import { divideTakeHome } from '@/lib/divide-take-home';
import {
  addMoney,
  compareMoney,
  formatPeso,
  multiplyPercent,
  percentOf,
  subtractMoney,
  trimAmount,
} from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import { allocateIncome } from '../actions';
import { allocateIncomeSchema, type Payday } from '../schemas';
import CustomAssignRow from './custom-assign-row';

export type AssignBudget = { id: string; name: string; percent: number | null; amount: string | null };

type CustomAllocateFormProps = {
  payday: Payday;
  budgets: AssignBudget[];
  onDone: () => void;
};

const CustomAllocateForm = ({ payday, budgets, onDone }: CustomAllocateFormProps) => {
  const id = useId();
  const [typedPercents, setTypedPercents] = useState<Record<string, string>>({});
  const name = payday.day === null ? payday.name : `${formatDay(payday.receivedOn)} salary`;
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: {
      incomeId: payday.id,
      allocations: budgets.map((budget) => ({
        budgetId: budget.id,
        amount: trimAmount(
          payday.shares.find(({ budgetId }) => budgetId === budget.id)?.amount ?? '0',
        ),
      })),
    },
    schema: allocateIncomeSchema,
    action: allocateIncome,
    onSaved: () => {
      toast.success(`${name} assigned to budgets`);
      onDone();
    },
  });
  const assigned = addMoney(...draft.allocations.map(({ amount }) => amount));
  const left = subtractMoney(payday.takeHome, assigned);
  const isOver = compareMoney(left, '0') < 0;

  const setAmount = (budgetId: string, amount: string) => {
    setTypedPercents((typed) =>
      Object.fromEntries(Object.entries(typed).filter(([key]) => key !== budgetId)),
    );
    change({
      allocations: draft.allocations.map((row) =>
        row.budgetId === budgetId ? { ...row, amount } : row,
      ),
    });
  };

  const setPercent = (budgetId: string, percent: string) => {
    setTypedPercents((typed) => ({ ...typed, [budgetId]: percent }));
    const amount = trimAmount(multiplyPercent(payday.takeHome, Number(percent) || 0));
    change({
      allocations: draft.allocations.map((row) =>
        row.budgetId === budgetId ? { ...row, amount } : row,
      ),
    });
  };

  const getPercent = (budgetId: string, amount: string): string =>
    typedPercents[budgetId] ?? String(percentOf(amount || '0', payday.takeHome, 1));

  const handleUsePercents = () => {
    const amounts = divideTakeHome(payday.takeHome, budgets);
    setTypedPercents({});
    change({
      allocations: budgets.map((budget) => ({
        budgetId: budget.id,
        amount: trimAmount(amounts.get(budget.id) ?? '0'),
      })),
    });
  };

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <div aria-live="polite" className="flex items-baseline justify-between gap-4">
        <p className={isOver ? 'text-base font-medium text-warning' : 'text-base text-muted-foreground'}>
          {isOver ? 'Over take-home pay by' : 'Unassigned'}
        </p>
        <p className={isOver ? 'text-2xl font-semibold text-warning tabular-nums' : 'text-2xl font-semibold tabular-nums'}>
          {formatPeso(isOver ? subtractMoney('0', left) : left)}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">
        Take-home pay {formatPeso(payday.takeHome)}. Type pesos or a percentage.
      </p>
      <ul className="flex flex-col gap-1">
        {draft.allocations.map((row, position) => {
          const budgetName = budgets.find(({ id: budgetId }) => budgetId === row.budgetId)?.name;
          return (
            <CustomAssignRow
              key={row.budgetId}
              id={`${id}-${position}`}
              name={budgetName ?? 'Budget'}
              amount={row.amount}
              percent={getPercent(row.budgetId, row.amount)}
              error={errors[`allocations.${position}.amount`]}
              onAmountChange={(amount) => setAmount(row.budgetId, amount)}
              onPercentChange={(percent) => setPercent(row.budgetId, percent)}
            />
          );
        })}
      </ul>
      <CustomTextButton className="self-start" onClick={handleUsePercents}>
        Use my percentages
      </CustomTextButton>
      <CustomDialogActions>
        <CustomSubmitButton
          label={`Assign ${formatPeso(assigned)}`}
          pendingLabel="Assigning…"
          isPending={isPending}
        />
      </CustomDialogActions>
    </form>
  );
};

export default CustomAllocateForm;
