import { addMoney, compareMoney } from '@/lib/money';
import { getToday } from '@/lib/today';

import { listBudgetRows } from './budget-rows';
import CustomHomeBudgetLink from './custom-home-budget-link';
import CustomHomeIncome from './custom-home-income';
import { loadCutoff, loadPaydays } from './home-data';
import { listPeriodPaydays } from './period-paydays';

const CustomHomeBudgets = async () => {
  const [{ cutoff, budgets }, paydays] = await Promise.all([loadCutoff(), loadPaydays()]);
  const periodPaydays = listPeriodPaydays(paydays, cutoff, getToday());
  const rows = listBudgetRows(budgets);
  const unassigned = addMoney(...periodPaydays.map((payday) => payday.unassigned));
  const hasUnassigned = compareMoney(unassigned, '0') > 0;
  const isNothingAssigned = budgets.every(({ allocated }) => compareMoney(allocated, '0') <= 0);

  return (
    <section aria-labelledby="home-budgets" className="@container flex min-w-0 flex-col gap-2">
      <h2 id="home-budgets" className="text-base font-medium">
        Budgets
      </h2>
      <div className="overflow-hidden rounded-2xl bg-card">
        {rows.length > 0 ? (
          <ul className="[&>li]:border-b [&>li:last-child]:border-b-0">
            {rows.map((row) => (
              <CustomHomeBudgetLink key={row.id} row={row} />
            ))}
          </ul>
        ) : null}
        <ul className={rows.length > 0 ? 'border-t-4 border-background' : undefined}>
          <CustomHomeIncome
            takeHome={addMoney(...periodPaydays.map(({ takeHome }) => takeHome))}
            unassigned={hasUnassigned ? unassigned : null}
            isNothingAssigned={isNothingAssigned}
          />
        </ul>
      </div>
    </section>
  );
};

export default CustomHomeBudgets;
