'use client';

import { useId } from 'react';

import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import type { Action } from '@/lib/action-result';
import { addMoney, compareMoney, formatPeso, moneySchema, trimAmount } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';

import CustomAmountInput from './custom-amount-input';
import CustomSubmitButton from './custom-submit-button';

export type CustomAddMoneyFormProps = {
  itemName: string;
  saved: string;
  target: string | null;
  chips: { label: string; amount: string }[];
  fields: Record<string, string>;
  action: Action;
  onDone: () => void;
};

const schema = z.object({ amount: moneySchema });

const CustomAddMoneyForm = ({
  itemName,
  saved,
  target,
  chips,
  fields,
  action,
  onDone,
}: CustomAddMoneyFormProps) => {
  const id = useId();
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: { ...fields, amount: '' },
    schema,
    action,
    onSaved: ({ amount }) => {
      const added = moneySchema.parse(amount);
      const isReached =
        target !== null &&
        compareMoney(saved, target) < 0 &&
        compareMoney(addMoney(saved, added), target) >= 0;
      toast.success(
        isReached ? `${itemName} reached ${formatPeso(target)}` : `${formatPeso(added)} added to ${itemName}`,
      );
      onDone();
    },
  });
  const typed = moneySchema.safeParse(draft.amount);
  const amount = typed.success ? typed.data : null;
  const savedAfter = addMoney(saved, amount ?? '0');

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-3">
        <CustomAmountInput
          id={`${id}-amount`}
          label="How much are you adding?"
          value={draft.amount}
          error={errors.amount}
          hasAutoFocus
          onChange={(value) => change({ amount: value })}
        />
        {chips.length > 0 ? (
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
        ) : null}
      </div>
      <p aria-live="polite" className="text-base tabular-nums">
        Saved after{' '}
        <span className="font-medium">
          {target === null
            ? formatPeso(savedAfter)
            : `${formatPeso(savedAfter)} of ${formatPeso(target)}`}
        </span>
      </p>
      <CustomSubmitButton
        label={amount ? `Add ${formatPeso(amount)}` : `Add to ${itemName}`}
        pendingLabel="Adding…"
        isPending={isPending}
      />
    </form>
  );
};

export default CustomAddMoneyForm;
