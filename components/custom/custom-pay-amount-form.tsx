'use client';

import { useId } from 'react';

import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import type { Action } from '@/lib/action-result';
import { compareMoney, formatPeso, moneySchema, subtractMoney, trimAmount } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import CustomAmountInput from './custom-amount-input';
import CustomPayFrom, { type PayFromBudget } from './custom-pay-from';
import CustomSubmitButton from './custom-submit-button';

export type PayKind = 'bill' | 'give' | 'debt';

export type CustomPayAmountFormProps = {
  kind: PayKind;
  itemName: string;
  max: string;
  chips: { label: string; amount: string }[];
  fields: Record<string, string>;
  action: Action;
  budgets?: PayFromBudget[];
  onDone: () => void;
};

const COPY = {
  bill: { verb: 'Pay', done: 'paid for', pending: 'Paying…', label: 'How much did you pay?' },
  debt: { verb: 'Pay', done: 'paid for', pending: 'Paying…', label: 'How much did you pay?' },
  give: { verb: 'Give', done: 'given to', pending: 'Giving…', label: 'How much did you give?' },
} as const satisfies Record<PayKind, { verb: string; done: string; pending: string; label: string }>;

const PICK_REASON = 'Choose the budget the money comes from.';

const CustomPayAmountForm = ({
  kind,
  itemName,
  max,
  chips,
  fields,
  action,
  budgets,
  onDone,
}: CustomPayAmountFormProps) => {
  const id = useId();
  const copy = COPY[kind];
  const isPicking = budgets !== undefined;
  const schema = z.object({
    amount: moneySchema.refine((amount) => compareMoney(amount, max) <= 0, {
      message: `Enter ${formatPeso(max)} or less`,
    }),
    budgetId: isPicking ? z.string().min(1, PICK_REASON) : z.string(),
  });
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: { ...fields, amount: '', budgetId: fields.budgetId ?? '' },
    schema,
    action,
    onSaved: ({ amount, budgetId }) => {
      const paid = moneySchema.parse(amount);
      const from = budgets?.find((budget) => budget.id === budgetId)?.name;
      const isPaidOff = kind === 'debt' && compareMoney(paid, max) === 0;
      toast.success(
        isPaidOff ? `${itemName} is paid off` : `${formatPeso(paid)} ${copy.done} ${itemName}`,
        { description: from ? `From ${from}` : undefined },
      );
      onDone();
    },
  });
  const typed = moneySchema.safeParse(draft.amount);
  const amount = typed.success ? typed.data : null;
  const after = subtractMoney(max, amount ?? '0');
  const isMissingBudget = isPicking && draft.budgetId === '';

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-3">
        <CustomAmountInput
          id={`${id}-amount`}
          label={copy.label}
          value={draft.amount}
          error={errors.amount}
          hint={`Type any amount, up to the ${formatPeso(max)} left.`}
          hasAutoFocus
          onChange={(value) => change({ amount: value })}
        />
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <Button
              key={chip.label}
              type="button"
              variant="secondary"
              className="min-h-12 px-4 text-base font-normal tabular-nums"
              onClick={() => change({ amount: trimAmount(chip.amount) })}
            >
              {chip.label}
            </Button>
          ))}
        </div>
      </div>
      {budgets ? (
        <CustomPayFrom
          id={`${id}-budget`}
          value={draft.budgetId}
          amount={amount}
          budgets={budgets}
          error={errors.budgetId}
          onChange={(budgetId) => change({ budgetId })}
        />
      ) : null}
      <p aria-live="polite" className="text-base tabular-nums">
        Left on {itemName} after{' '}
        <span className="font-medium">
          {compareMoney(after, '0') < 0 ? formatPeso('0') : formatPeso(after)}
        </span>
      </p>
      <div className="flex flex-col gap-2">
        <CustomSubmitButton
          label={amount ? `${copy.verb} ${formatPeso(amount)}` : `${copy.verb} ${itemName}`}
          pendingLabel={copy.pending}
          isPending={isPending}
        />
        {isMissingBudget && !errors.budgetId ? (
          <p className="text-sm text-muted-foreground">{PICK_REASON}</p>
        ) : null}
      </div>
    </form>
  );
};

export default CustomPayAmountForm;
