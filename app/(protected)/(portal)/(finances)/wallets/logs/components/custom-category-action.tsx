import type { CategoryUsage } from '@/app/(protected)/(portal)/(finances)/income/interface';
import CustomAddMoneyDialog from '@/components/custom/custom-add-money-dialog';
import CustomPayDialog from '@/components/custom/custom-pay-dialog';
import { compareMoney, formatPeso } from '@/lib/money';

import { addMoney, createExpense } from '../actions';

type CustomCategoryActionProps = {
  category: CategoryUsage;
  intent: 'pay' | 'give' | 'add-money';
  today: string;
};

const isAboveZero = (amount: string): boolean => compareMoney(amount, '0') > 0;

const CustomCategoryAction = ({ category, intent, today }: CustomCategoryActionProps) => {
  const due = category.missing;
  const chips = isAboveZero(due) ? [{ label: `Use ${formatPeso(due)}`, amount: due }] : [];

  if (intent === 'add-money') {
    return (
      <CustomAddMoneyDialog
        itemName={category.name}
        saved={category.progress}
        target={category.totalAmount}
        chips={chips}
        action={addMoney}
        fields={{
          budgetId: '',
          categoryId: category.id,
          datedOn: today,
        }}
      />
    );
  }

  const max = category.remaining !== null && !isAboveZero(due) ? category.remaining : due;

  return (
    <CustomPayDialog
      kind={intent === 'give' ? 'give' : 'bill'}
      itemName={category.name}
      max={max}
      chips={chips}
      action={createExpense}
      fields={{
        budgetId: category.budgetId,
        categoryId: category.id,
        name: category.name,
        description: '',
        datedOn: today,
      }}
    />
  );
};

export default CustomCategoryAction;
