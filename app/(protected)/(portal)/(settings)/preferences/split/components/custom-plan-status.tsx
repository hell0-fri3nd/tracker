import { compareMoney, formatPeso, subtractMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

import type { PlanTotals } from '../lib/plan-draft';

type CustomPlanStatusProps = {
  totals: PlanTotals;
  takeHome: string;
  dayLabel?: string;
};

const getStatus = ({ left, isOver }: PlanTotals): string => {
  if (isOver) return `${formatPeso(subtractMoney('0', left))} over`;
  return compareMoney(left, '0') === 0 ? 'All assigned' : `${formatPeso(left)} unassigned`;
};

const CustomPlanStatus = ({ totals, takeHome, dayLabel }: CustomPlanStatusProps) => (
  <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-base">
    <p className="tabular-nums">
      <span className="font-medium">{formatPeso(takeHome)}</span> take-home pay
      {dayLabel ? <span className="text-muted-foreground">, {dayLabel}</span> : null}
    </p>
    <p
      aria-live="polite"
      className={cn('font-medium tabular-nums', totals.isOver && 'text-warning')}
    >
      {getStatus(totals)}
    </p>
  </div>
);

export default CustomPlanStatus;
