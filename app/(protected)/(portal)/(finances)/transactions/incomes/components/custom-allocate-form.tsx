'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomDialogActions from '@/components/custom/custom-dialog-actions';
import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTextButton from '@/components/custom/custom-text-button';
import { divideTakeHome } from '@/lib/divide-take-home';
import { addMoney, compareMoney, formatPeso, subtractMoney, trimAmount } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import { allocateIncome } from '../actions';
import { allocateIncomeSchema, type Payday } from '../schemas';

type CustomAllocateFormProps = {
  payday: Payday;
  budgets: { id: string; name: string; percent: number | null; amount: string | null }[];
  onDone: () => void;
};

const CustomAllocateForm = ({ payday, budgets, onDone }: CustomAllocateFormProps) => {
  const id = useId();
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
      toast.success(`${payday.name} assigned to budgets`);
      onDone();
    },
  });
  const left = subtractMoney(
    payday.takeHome,
    addMoney(...draft.allocations.map(({ amount }) => amount)),
  );
  const isOver = compareMoney(left, '0') < 0;

  const handleUsePercents = () => {
    const amounts = divideTakeHome(payday.takeHome, budgets);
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
        <p className="text-base text-muted-foreground">{isOver ? 'Over take-home pay by' : 'Unassigned'}</p>
        <p className={`text-2xl font-medium tabular-nums ${isOver ? 'text-warning' : ''}`}>
          {formatPeso(isOver ? subtractMoney('0', left) : left)}
        </p>
      </div>
      <CustomTextButton className="self-start" onClick={handleUsePercents}>
        Use my percentages
      </CustomTextButton>
      <div className="grid gap-x-3 gap-y-4 sm:grid-cols-2">
        {draft.allocations.map((row, position) => (
          <CustomMoneyField
            key={row.budgetId}
            id={`${id}-${position}`}
            label={budgets[position]?.name ?? 'Budget'}
            value={row.amount}
            error={errors[`allocations.${position}.amount`]}
            onChange={(amount) =>
              change({
                allocations: draft.allocations.map((old) =>
                  old.budgetId === row.budgetId ? { ...old, amount } : old,
                ),
              })
            }
          />
        ))}
      </div>
      <CustomDialogActions>
        <CustomSubmitButton label="Assign money" isPending={isPending} />
      </CustomDialogActions>
    </form>
  );
};

export default CustomAllocateForm;
