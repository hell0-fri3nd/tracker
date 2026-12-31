import type {
  BudgetUsage,
  Cutoff,
  DailyPlan,
  LogEntry,
  Payday,
} from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomLead from '@/components/custom/custom-lead';
import { daysBetween, formatDay } from '@/lib/dates';
import {
  addMoney,
  compareMoney,
  formatPeso,
  formatWholePeso,
  subtractMoney,
} from '@/lib/money';

import CustomSahodDetails from './custom-sahod-details';
import CustomSahodLine from './custom-sahod-line';
import { buildSahodBalance } from './sahod-balance';

type CustomHomeSahodProps = {
  cutoff: Cutoff;
  today: string;
  paydays: Payday[];
  budgets: BudgetUsage[];
  plan: DailyPlan;
  logs: LogEntry[];
};

const listNames = (names: string[]): string => new Intl.ListFormat('en').format(names);

const getNextSahodText = (daysLeft: number, nextPayday: string): string => {
  if (daysLeft <= 0) return 'Today is payday';
  if (daysLeft === 1) return `Next payday is tomorrow, ${formatDay(nextPayday)}`;
  return `Next payday is in ${daysLeft} days, ${formatDay(nextPayday)}`;
};

const getDailyText = ({ perDay, daysLeft, budgetNames }: DailyPlan): string | null => {
  if (budgetNames.length === 0) return null;
  const names = listNames(budgetNames);
  if (compareMoney(perDay, '0') <= 0) return `You have nothing left to spend on ${names}`;
  const amount = formatWholePeso(perDay);
  return daysLeft > 0
    ? `You can spend ${amount} a day on ${names}`
    : `You can still spend ${amount} on ${names}`;
};

const CustomHomeSahod = ({ cutoff, today, paydays, budgets, plan, logs }: CustomHomeSahodProps) => {
  const setAside = addMoney(...budgets.map(({ added }) => added));
  const spent = addMoney(...budgets.map((budget) => budget.spent));
  const income = addMoney(...paydays.map(({ amount }) => amount));
  const takeHome = addMoney(...paydays.map((payday) => payday.takeHome));
  const left = subtractMoney(subtractMoney(takeHome, setAside), spent);
  const isOver = compareMoney(left, '0') < 0;
  const dailyText = getDailyText(plan);
  const details = [
    { label: 'Salary', value: income },
    {
      label: 'Deductions',
      value: subtractMoney('0', subtractMoney(income, takeHome)),
    },
    { label: 'Set aside', value: subtractMoney('0', setAside) },
    { label: 'Spent', value: subtractMoney('0', spent) },
  ].map(({ label, value }) => ({ label, value: formatPeso(value) }));

  return (
    <section aria-label="Salary" className="flex min-w-0 flex-col gap-1">
      <div className="grid grid-cols-1 items-end gap-x-6 gap-y-3 @4xl:grid-cols-2 @4xl:gap-y-4">
        <CustomLead
          value={formatPeso(isOver ? subtractMoney('0', left) : left)}
          words={isOver ? 'over your salary' : 'left from your salary'}
          isWarning={isOver}
        >
          <p className="font-medium">
            {getNextSahodText(daysBetween(today, cutoff.nextPayday), cutoff.nextPayday)}
          </p>
          {dailyText ? <p className="text-muted-foreground">{dailyText}</p> : null}
        </CustomLead>
        <CustomSahodLine
          balance={buildSahodBalance({ start: cutoff.start, today, left, logs, paydays })}
          totalDays={Math.max(1, daysBetween(cutoff.start, cutoff.nextPayday))}
          nextPayday={cutoff.nextPayday}
        />
      </div>
      <CustomSahodDetails details={details} />
    </section>
  );
};

export default CustomHomeSahod;
