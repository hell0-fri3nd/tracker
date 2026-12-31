import CustomExpenseLink from '@/components/custom/custom-expense-link';
import { getLinkButtonClasses } from '@/components/custom/link-button-classes';
import { addDays, listDates } from '@/lib/dates';
import { addMoney } from '@/lib/money';
import { getToday } from '@/lib/today';

import CustomWeekDays from './custom-week-days';
import { loadLogs } from './home-data';

const DAYS_SHOWN = 7;

const CustomHomeWeek = async () => {
  const logs = await loadLogs();
  const today = getToday();
  const dates = listDates(addDays(today, 1 - DAYS_SHOWN), today);
  const shownLogs = logs.filter(
    ({ kind, datedOn }) => kind !== 'transfer' && dates.includes(datedOn),
  );
  const hasAnyExpense = logs.some(({ kind }) => kind === 'expense');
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
        Last 7 days
      </h2>
      {shownLogs.length > 0 ? (
        <CustomWeekDays days={days} logs={shownLogs} today={today} />
      ) : (
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-card p-4">
          <p className="text-base text-muted-foreground">
            {hasAnyExpense
              ? 'No expenses in the last 7 days. Add the last thing you paid for.'
              : 'No expenses yet. Add the last thing you paid for.'}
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
