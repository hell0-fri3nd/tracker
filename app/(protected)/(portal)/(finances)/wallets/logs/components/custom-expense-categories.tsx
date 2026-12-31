'use client';

import type { ReactNode } from 'react';

import { Check } from 'lucide-react';

import CustomIcon from '@/components/custom/custom-icon';
import { getErrorId } from '@/components/custom/field-ids';
import { Button } from '@/components/ui/button';

import type { ExpenseOptions } from '../lib/expense-options';

type CustomExpenseCategoriesProps = {
  id: string;
  value: string;
  categories: ExpenseOptions['categories'];
  error?: string;
  newCategory?: ReactNode;
  onPick: (categoryId: string) => void;
};

const CustomExpenseCategories = ({
  id,
  value,
  categories,
  error,
  newCategory,
  onPick,
}: CustomExpenseCategoriesProps) => {
  if (categories.length === 0) return newCategory ? <div>{newCategory}</div> : null;

  return (
    <div
      role="group"
      tabIndex={-1}
      aria-labelledby={id}
      aria-describedby={error ? getErrorId(id) : undefined}
      aria-invalid={Boolean(error)}
      className="flex min-w-0 flex-col gap-1 rounded-xl bg-card p-3"
    >
      <p id={id} className="text-base font-medium">
        Category (optional)
      </p>
      <div className="flex flex-wrap gap-x-2">
        {categories.map((category) => {
          const isPicked = category.id === value;

          return (
            <Button
              key={category.id}
              type="button"
              variant="ghost"
              aria-pressed={isPicked}
              className="h-auto min-h-12 max-w-full gap-2 rounded-xl px-2.5 text-base font-normal whitespace-normal aria-pressed:border-foreground aria-pressed:font-medium aria-pressed:ring-1 aria-pressed:ring-foreground aria-pressed:ring-inset [&_svg]:size-5"
              onClick={() => onPick(isPicked ? '' : category.id)}
            >
              <CustomIcon name={category.icon} />
              <span className="min-w-0 text-left wrap-anywhere">{category.name}</span>
              {isPicked ? <Check aria-hidden="true" /> : null}
            </Button>
          );
        })}
        {newCategory}
      </div>
      {error ? (
        <p id={getErrorId(id)} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
};

export default CustomExpenseCategories;
