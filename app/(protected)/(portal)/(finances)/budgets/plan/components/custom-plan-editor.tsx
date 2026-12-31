'use client';

import { useId } from 'react';
import Link from 'next/link';

import { ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

import CustomSubmitButton from '@/components/custom/custom-submit-button';
import { formatDay } from '@/lib/dates';
import { getBudgetRoute } from '@/lib/routes';
import { useDraftForm } from '@/lib/use-draft-form';

import { updatePlan } from '../actions';
import { toPlanDraft } from '../lib/plan-draft';
import { type Budget, updatePlanSchema } from '../schemas';
import CustomPlanFields from './custom-plan-fields';

type CustomPlanEditorProps = {
  budgets: Budget[];
  takeHome: string;
  startsOn: string | null;
  hasLinks?: boolean;
  onSaved?: () => void;
};

const CustomPlanEditor = ({
  budgets,
  takeHome,
  startsOn,
  hasLinks = false,
  onSaved,
}: CustomPlanEditorProps) => {
  const id = useId();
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
      onSaved?.();
    },
  });

  return (
    <form noValidate className="flex min-w-0 flex-col gap-5" onSubmit={handleSubmit}>
      <CustomPlanFields
        id={id}
        rows={draft.budgets}
        takeHome={takeHome}
        errors={errors}
        onChange={(rows) => change({ budgets: rows })}
        renderName={
          hasLinks
            ? ({ name }) => (
                <Link
                  href={getBudgetRoute(name)}
                  className="-ml-2 inline-flex min-h-12 max-w-full items-center gap-1 rounded-lg px-2 hover:bg-muted"
                >
                  <span className="min-w-0 wrap-anywhere">{name}</span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-5 shrink-0 text-muted-foreground"
                  />
                </Link>
              )
            : undefined
        }
      />
      <CustomSubmitButton label="Save budgets" isPending={isPending} />
    </form>
  );
};

export default CustomPlanEditor;
