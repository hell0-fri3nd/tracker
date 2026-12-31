import Link from 'next/link';

import CustomDarkCard from '@/components/custom/custom-dark-card';
import CustomProgressBar from '@/components/custom/custom-progress-bar';
import { formatDay } from '@/lib/dates';
import { formatPeso, percentOf, subtractMoney } from '@/lib/money';
import { TRANSACTION_VIEWS } from '@/lib/routes';

import type { BudgetUsage } from '../cutoffs/schemas';

type CustomBudgetBalanceProps = {
  budget: BudgetUsage;
  percent: number | null;
  end: string;
};

const CustomBudgetBalance = ({ budget, percent, end }: CustomBudgetBalanceProps) => (
  <CustomDarkCard
    label={budget.isOver ? 'Over by' : `Left until ${formatDay(end)}`}
    value={formatPeso(budget.isOver ? subtractMoney('0', budget.left) : budget.left)}
  >
    <div className="flex flex-col gap-3 pt-2">
      <CustomProgressBar
        value={percentOf(budget.used, budget.allocated)}
        label={`${budget.name} used`}
        tone={budget.isOver ? 'warning' : 'brand'}
        isOnDark
      />
      <p className="flex flex-wrap items-center justify-between gap-x-4 tabular-nums">
        {formatPeso(budget.used)} of {formatPeso(budget.allocated)} used
        <Link
          href={TRANSACTION_VIEWS.budgets}
          className="inline-flex min-h-12 items-center text-surface-dark-foreground underline underline-offset-4"
        >
          {percent === null ? 'Change amount' : `Change ${percent}%`}
        </Link>
      </p>
    </div>
  </CustomDarkCard>
);

export default CustomBudgetBalance;
