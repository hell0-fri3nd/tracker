'use client';

import { Check } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { type ExpenseDraft, type ExpenseOptions, getAutoName } from '../lib/expense-options';

const NAME_COUNT = 3;

type CustomPastNamesProps = {
  draft: ExpenseDraft;
  options: ExpenseOptions;
  onPick: (name: string) => void;
};

const CustomPastNames = ({ draft, options, onPick }: CustomPastNamesProps) => {
  const autoName = getAutoName(options, draft);
  const inTarget = options.pastExpenses.filter(({ budgetId, categoryId }) =>
    draft.categoryId ? categoryId === draft.categoryId : budgetId === draft.budgetId,
  );
  const names = [...new Set(inTarget.map(({ name }) => name))]
    .filter((name) => name !== autoName)
    .slice(0, NAME_COUNT);
  if (names.length === 0) return null;

  return (
    <div role="group" aria-label="Names you used before" className="flex flex-wrap gap-2">
      {names.map((name) => (
        <Button
          key={name}
          type="button"
          variant="secondary"
          aria-pressed={name === draft.name}
          className="h-auto min-h-12 max-w-full gap-2 rounded-xl px-3 text-base font-normal whitespace-normal aria-pressed:border-foreground aria-pressed:font-medium aria-pressed:ring-1 aria-pressed:ring-foreground aria-pressed:ring-inset [&_svg]:size-5"
          onClick={() => onPick(name)}
        >
          <span className="min-w-0 wrap-anywhere">{name}</span>
          {name === draft.name ? <Check aria-hidden="true" /> : null}
        </Button>
      ))}
    </div>
  );
};

export default CustomPastNames;
