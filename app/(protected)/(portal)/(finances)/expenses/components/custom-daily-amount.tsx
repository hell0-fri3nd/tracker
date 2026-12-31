import type { DailyPlan } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { compareMoney, formatPeso, formatWholePeso, subtractMoney } from '@/lib/money';

import CustomDayStrip from './custom-day-strip';

type CustomDailyAmountProps = {
  plan: DailyPlan;
};

const getNote = ({ daysLeft, setAside }: DailyPlan): string => {
  const parts = [
    daysLeft > 1 ? `for ${daysLeft} days` : 'for today',
    compareMoney(setAside, '0') > 0 ? 'after unpaid bills and debts' : '',
  ];
  return parts.filter(Boolean).join(', ');
};

const CustomDailyAmount = ({ plan }: CustomDailyAmountProps) => {
  const { perDay, free, daysLeft, days } = plan;
  const isShort = compareMoney(free, '0') < 0;

  return (
    <section aria-labelledby="amount-a-day" className="flex min-w-0 flex-col gap-3">
      {isShort ? (
        <h2 id="amount-a-day" className="text-lg font-medium text-warning tabular-nums">
          Short by {formatPeso(subtractMoney('0', free))} after unpaid bills and debts
        </h2>
      ) : (
        <div className="flex flex-col gap-1">
          <h2
            id="amount-a-day"
            className="flex flex-wrap items-baseline gap-x-2 text-lg font-medium"
          >
            <span>You can spend</span>
            <span className="text-total font-medium tracking-tight whitespace-nowrap tabular-nums">
              {formatWholePeso(perDay)}
            </span>
            <span>{daysLeft > 0 ? 'a day' : 'today'}</span>
          </h2>
          <p className="text-sm text-muted-foreground">{getNote(plan)}</p>
        </div>
      )}
      <CustomDayStrip days={days} perDay={isShort ? '0.00' : perDay} />
    </section>
  );
};

export default CustomDailyAmount;
