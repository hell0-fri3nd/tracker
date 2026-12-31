import Link from 'next/link';

import { compareMoney, formatPeso } from '@/lib/money';
import { SETTINGS_EDITS } from '@/lib/routes';
import { cn } from '@/lib/utils';

import type { BudgetUsage, DailyPlan } from '../cutoffs/schemas';
import CustomFold from './custom-fold';

type CustomBudgetDetailsProps = {
  budget: BudgetUsage;
  percent: number | null;
  plan: DailyPlan | null;
};

const CustomBudgetDetails = ({ budget, percent, plan }: CustomBudgetDetailsProps) => {
  const rows = [
    { label: 'Assigned this pay period', value: budget.allocated },
    { label: budget.list === 'additions' ? 'Saved or paid' : 'Used', value: budget.used },
    ...(plan
      ? [
          { label: 'Set aside for bills and debts', value: plan.setAside },
          { label: 'Left to spend', value: plan.free },
        ]
      : []),
  ];

  return (
    <CustomFold
      title="Budget details"
      trailing={percent === null ? 'Fixed amount' : `${percent}%`}
    >
      <div className="flex flex-col gap-1 px-4 pt-2 pb-2">
        <dl className="flex flex-col gap-3 text-base">
          {rows.map(({ label, value }) => (
            <div key={label} className="flex items-baseline justify-between gap-4">
              <dt className="min-w-0 text-muted-foreground">{label}</dt>
              <dd
                className={cn(
                  'shrink-0 tabular-nums',
                  compareMoney(value, '0') < 0 && 'font-medium text-warning',
                )}
              >
                {formatPeso(value)}
              </dd>
            </div>
          ))}
        </dl>
        <Link
          href={`${SETTINGS_EDITS.budgets}&id=${budget.id}`}
          className="flex min-h-12 w-fit items-center rounded-lg text-base underline underline-offset-4"
        >
          Edit in Settings
        </Link>
      </div>
    </CustomFold>
  );
};

export default CustomBudgetDetails;
