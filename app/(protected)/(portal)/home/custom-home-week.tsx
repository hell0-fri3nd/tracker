import type { LogEntry } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomExpenseLink from '@/components/custom/custom-expense-link';
import { getLinkButtonClasses } from '@/components/custom/link-button-classes';
import { addDays, listDates } from '@/lib/dates';
import { addMoney } from '@/lib/money';

import CustomWeekDays from './custom-week-days';

type CustomHomeWeekProps = {
  logs: LogEntry[];
  today: string;
};

const DAYS_SHOWN = 7;

const CustomHomeWeek = ({ logs, today }: CustomHomeWeekProps) => {
  const dates = listDates(addDays(today, 1 - DAYS_SHOWN), today);
  const shownLogs = logs.filter(
    ({ kind, datedOn }) => kind !== 'transfer' && dates.includes(datedOn),
  );
  const days = dates.map((date) => {
    const dayLogs = shownLogs.filter(({ datedOn }) => datedOn === date);
    return {
      date,
      amount: addMoney(
        ...dayLogs.filter(({ kind }) => kind === 'expense').map(({ amount: spent }) => spent),
      ),
      isLogged: dayLogs.length > 0,
    };
  });

  return (
    <section aria-labelledby="home-week" className="flex min-w-0 flex-col gap-2">
      <h2 id="home-week" className="text-base font-medium">
        Spent each day
      </h2>
      {shownLogs.length > 0 ? (
        <CustomWeekDays days={days} logs={shownLogs} today={today} />
      ) : (
        <div className="flex flex-col items-start gap-4">
          <p className="text-base text-muted-foreground">
            No expenses in the last 7 days. Add the last thing you paid for.
          </p>
          <CustomExpenseLink className={getLinkButtonClasses('default')}>
            Add expense
          </CustomExpenseLink>
        </div>
      )}
    </section>
  );
};

export default CustomHomeWeek;
