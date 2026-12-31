import { CalendarDays } from 'lucide-react';

import { listBudgets } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLinkButton from '@/components/custom/custom-link-button';
import { compareMoney } from '@/lib/money';
import { formatOrdinal } from '@/lib/paydays';
import { ROUTES } from '@/lib/routes';
import { getToday } from '@/lib/today';

import CustomAddIncome from '../incomes/components/custom-add-income';
import {
  getCurrentCutoff,
  getLastCutoff,
  listCutoffUsage,
  listPaydays,
  listWalletBalances,
} from '../interface';
import CustomEarlierPaydays from './custom-earlier-paydays';
import CustomLastCutoff from './custom-last-cutoff';
import CustomNextPayday from './custom-next-payday';
import CustomPayPeriod from './custom-pay-period';
import CustomToAssign from './custom-to-assign';
import { groupPaydays } from './payday-rows';

const CustomPaydaysView = async () => {
  const [paydays, usages, current, wallets, budgets, last] = await Promise.all([
    listPaydays(),
    listCutoffUsage(),
    getCurrentCutoff(),
    listWalletBalances(),
    listBudgets(),
    getLastCutoff(),
  ]);
  const { current: period, next, toAssign, earlier } = groupPaydays({
    paydays,
    usages,
    currentId: current.cutoff.incomeId,
    last,
  });
  const days = [...new Set(paydays.flatMap(({ isDefault, day }) => (isDefault && day ? day : [])))]
    .toSorted((a, b) => a - b)
    .map(formatOrdinal)
    .join(' and ');
  const largestWallet = wallets
    .filter(({ isSavings }) => !isSavings)
    .toSorted((a, b) => compareMoney(b.balance, a.balance))[0];
  const utangBudgets = new Map(
    (last?.overspent ?? []).flatMap(({ name }): [string, string][] => {
      const utang = current.budgets
        .flatMap(({ categories }) => categories)
        .find((row) => row.kind === 'debt' && row.name === `Overspent in ${name}`);
      return utang ? [[name, utang.budgetName]] : [];
    }),
  );

  const options = {
    wallets: wallets.map(({ id, name, icon }) => ({ id, name, icon })),
    budgets: budgets.map(({ id, name, percent, amount }) => ({ id, name, percent, amount })),
  };

  if (paydays.length === 0) {
    return (
      <CustomEmptyState
        icon={<CalendarDays />}
        title="No salary yet"
        hint="Set up your salary once, and Tracker adds every payday for you."
        action={<CustomLinkButton href={ROUTES.onboarding}>Set up salary</CustomLinkButton>}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-2 lg:items-start">
      {period?.period ? (
        <CustomPayPeriod payday={period.payday} period={period.period} options={options} />
      ) : null}
      <CustomNextPayday
        next={next}
        today={getToday()}
        days={days}
        options={options}
        action={
          <CustomAddIncome
            wallets={options.wallets}
            walletId={paydays[0]?.walletId ?? ''}
            today={getToday()}
          />
        }
      />
      {toAssign.length > 0 ? <CustomToAssign paydays={toAssign} budgets={options.budgets} /> : null}
      {earlier.length > 0 ? (
        <CustomEarlierPaydays
          rows={earlier}
          options={options}
          lastId={last?.incomeId ?? null}
          lastActions={
            last ? (
              <CustomLastCutoff
                last={last}
                wallets={wallets}
                walletId={largestWallet?.id ?? wallets[0]?.id ?? ''}
                utangBudgets={utangBudgets}
              />
            ) : null
          }
        />
      ) : null}
    </div>
  );
};

export default CustomPaydaysView;
