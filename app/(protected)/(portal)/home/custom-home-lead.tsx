import type { BudgetUsage, Payday } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { daysBetween } from '@/lib/dates';
import { compareMoney, formatWholePeso, subtractMoney } from '@/lib/money';
import { getToday } from '@/lib/today';

import CustomHomeRunway from './custom-home-runway';
import { loadCutoff, loadLogs, loadPlan } from './home-data';
import { buildSahodBalance } from './sahod-balance';
import { getDailyText, getNextPaydayText } from './runway-text';
import { getSalaryLeft } from './salary-left';

type CustomHomeLeadProps = {
  paydays: Payday[];
  budgets: BudgetUsage[];
  isDailyShown: boolean;
};

const CustomHomeLead = async ({ paydays, budgets, isDailyShown }: CustomHomeLeadProps) => {
  const [{ cutoff }, plan, logs] = await Promise.all([loadCutoff(), loadPlan(), loadLogs()]);
  const today = getToday();
  const left = getSalaryLeft(paydays, budgets);
  const isOver = compareMoney(left, '0') < 0;
  const dailyText = getDailyText(plan);

  return (
    <section aria-label="Salary left" className="flex min-w-0 flex-col gap-3">
      <CustomHomeRunway
        balance={buildSahodBalance({ start: cutoff.start, today, left, logs, paydays })}
        totalDays={Math.max(1, daysBetween(cutoff.start, cutoff.nextPayday))}
        nextPayday={cutoff.nextPayday}
        value={formatWholePeso(isOver ? subtractMoney('0', left) : left)}
        words={isOver ? 'over your salary' : 'left from your salary'}
        isOver={isOver}
      />
      <div className="max-w-xl text-base">
        <p className="font-medium">
          {getNextPaydayText(daysBetween(today, cutoff.nextPayday), cutoff.nextPayday)}
        </p>
        {isDailyShown && dailyText ? <p className="text-muted-foreground">{dailyText}</p> : null}
      </div>
    </section>
  );
};

export default CustomHomeLead;
