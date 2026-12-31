import { compareMoney, formatPeso, formatWholePeso, subtractMoney } from '@/lib/money';

import type { DailyPlan } from '../cutoffs/schemas';
import CustomDayStrip from './custom-day-strip';

type CustomDailyAmountProps = {
  plan: DailyPlan;
};

const listNames = (names: string[]): string => new Intl.ListFormat('en').format(names);

const getNote = ({ daysLeft, setAside, budgetNames }: DailyPlan): string => {
  const parts = [
    budgetNames.length > 1 ? `on ${listNames(budgetNames)}` : '',
    daysLeft > 1 ? `for ${daysLeft} days` : '',
    compareMoney(setAside, '0') > 0 ? 'after unpaid bills and debts' : '',
  ];
  return parts.filter(Boolean).join(', ');
};

const CustomDailyAmount = ({ plan }: CustomDailyAmountProps) => {
  const { perDay, free, daysLeft, days } = plan;
  const isShort = compareMoney(free, '0') < 0;

  return (
    <section aria-labelledby="amount-a-day" className="flex min-w-0 flex-col gap-2">
      {isShort ? (
        <h2 id="amount-a-day" className="text-base font-medium text-warning tabular-nums">
          Short by {formatPeso(subtractMoney('0', free))} after unpaid bills and debts
        </h2>
      ) : (
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h2 id="amount-a-day" className="text-base font-medium tabular-nums">
            You can {daysLeft > 0 ? '' : 'still '}spend {formatWholePeso(perDay)}
            {daysLeft > 0 ? ' a day' : ''}
          </h2>
          <p className="text-sm text-muted-foreground">{getNote(plan)}</p>
        </div>
      )}
      <CustomDayStrip days={days} perDay={isShort ? '0.00' : perDay} />
    </section>
  );
};

export default CustomDailyAmount;
