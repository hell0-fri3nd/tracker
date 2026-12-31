import type {
  BudgetUsage,
  CategoryUsage,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import CustomPayDialog from '@/components/custom/custom-pay-dialog';
import { isMoreThanZero } from '@/lib/item-status';
import { formatPeso } from '@/lib/money';

import { payDebt } from '../actions';

type CustomDebtPayProps = {
  debt: CategoryUsage;
  budgets: BudgetUsage[];
};

const CustomDebtPay = ({ debt, budgets }: CustomDebtPayProps) => {
  const left = debt.remaining ?? debt.missing;
  const chips = [
    ...(isMoreThanZero(debt.missing) && debt.missing !== left
      ? [{ label: `Use ${formatPeso(debt.missing)}`, amount: debt.missing }]
      : []),
    { label: `Use ${formatPeso(left)}`, amount: left },
  ];

  return (
    <CustomPayDialog
      kind="debt"
      itemName={debt.name}
      max={left}
      chips={chips}
      action={payDebt}
      fields={{ categoryId: debt.id }}
      budgets={budgets.map(({ id, name, left: budgetLeft }) => ({ id, name, left: budgetLeft }))}
    />
  );
};

export default CustomDebtPay;
