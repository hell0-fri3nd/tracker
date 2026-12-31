'use client';

import CustomIcon from '@/components/custom/custom-icon';
import { Button } from '@/components/ui/button';
import { formatPeso } from '@/lib/money';

import type { ExpenseOptions } from '../lib/expense-options';
import type { UsualItem } from '../schemas';

type CustomUsualItemsProps = {
  options: ExpenseOptions;
  onPick: (item: UsualItem) => void;
};

const CustomUsualItems = ({ options, onPick }: CustomUsualItemsProps) => {
  const { usualItems, categories, budgets } = options;
  if (usualItems.length === 0) return null;

  const findIcon = ({ budgetId, categoryId }: UsualItem) =>
    (categories.find(({ id }) => id === categoryId) ?? budgets.find(({ id }) => id === budgetId))
      ?.icon ?? 'receipt';

  return (
    <div className="flex flex-col gap-2">
      <p className="text-base font-medium">Your usual expenses</p>
      <div className="grid grid-cols-2 gap-2">
        {usualItems.map((item) => (
          <Button
            key={item.id}
            type="button"
            variant="secondary"
            className="h-auto min-h-14 min-w-0 shrink justify-start gap-2.5 rounded-xl px-3 py-1.5 text-left font-normal whitespace-normal [&_svg]:size-6"
            onClick={() => onPick(item)}
          >
            <CustomIcon name={findIcon(item)} />
            <span className="flex min-w-0 flex-col">
              <span className="line-clamp-2 text-sm wrap-anywhere">{item.name}</span>
              <span className="text-base font-medium tabular-nums">{formatPeso(item.amount)}</span>
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
};

export default CustomUsualItems;
