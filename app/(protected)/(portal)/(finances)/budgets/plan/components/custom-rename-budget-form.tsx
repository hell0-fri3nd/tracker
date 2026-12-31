'use client';

import { useId } from 'react';
import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTextField from '@/components/custom/custom-text-field';
import { getBudgetRoute } from '@/lib/routes';
import { useDraftForm } from '@/lib/use-draft-form';

import { updatePlan } from '../actions';
import { toPlanDraft } from '../lib/plan-draft';
import { type Budget, updatePlanSchema } from '../schemas';

type CustomRenameBudgetFormProps = {
  budgets: Budget[];
  budgetId: string;
  onDone: () => void;
};

const CustomRenameBudgetForm = ({
  budgets,
  budgetId,
  onDone,
}: CustomRenameBudgetFormProps) => {
  const id = useId();
  const router = useRouter();
  const position = budgets.findIndex((budget) => budget.id === budgetId);
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: { budgets: toPlanDraft(budgets) },
    schema: updatePlanSchema,
    action: updatePlan,
    onSaved: ({ budgets: rows }) => {
      const name = rows[position]?.name.trim() ?? '';
      toast.success(`Renamed to ${name}`);
      onDone();
      router.replace(getBudgetRoute(name));
    },
  });

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomTextField
        id={id}
        label="Name"
        value={draft.budgets[position]?.name ?? ''}
        error={errors[`budgets.${position}.name`] ?? errors.budgets}
        maxLength={60}
        onChange={(name) =>
          change({
            budgets: draft.budgets.map((row) => (row.id === budgetId ? { ...row, name } : row)),
          })
        }
      />
      <CustomSubmitButton label="Rename budget" isPending={isPending} />
    </form>
  );
};

export default CustomRenameBudgetForm;
