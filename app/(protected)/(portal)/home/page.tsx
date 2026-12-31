import type { Metadata } from 'next';

import { CalendarDays } from 'lucide-react';

import {
  getCurrentCutoff,
  getDailyPlan,
  listLogs,
  listPaydays,
  listWalletBalances,
} from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLinkButton from '@/components/custom/custom-link-button';
import { compareMoney } from '@/lib/money';
import { ROUTES } from '@/lib/routes';
import { getToday } from '@/lib/today';

import { toBudgetRow } from './budget-rows';
import CustomHomeBudgets from './custom-home-budgets';
import CustomHomeDues from './custom-home-dues';
import CustomHomeSahod from './custom-home-sahod';
import CustomHomeWeek from './custom-home-week';

export const metadata: Metadata = { title: 'Home' };

const HomePage = async () => {
  const [{ cutoff, budgets, dues, leftToPay }, paydays, logs, wallets, plan] = await Promise.all([
    getCurrentCutoff(),
    listPaydays(),
    listLogs(),
    listWalletBalances(),
    getDailyPlan(),
  ]);
  const today = getToday();
  const received = paydays.filter(
    ({ receivedOn }) => receivedOn >= cutoff.start && receivedOn <= today,
  );
  const shownBudgets = budgets.filter(
    ({ allocated, used }) => compareMoney(allocated, '0') > 0 || compareMoney(used, '0') > 0,
  );
  const walletId = logs.find(({ kind }) => kind === 'expense')?.walletId ?? wallets[0]?.id ?? '';
  const hasBills = budgets.some(({ categories }) =>
    categories.some(({ kind }) => kind === 'bill' || kind === 'debt'),
  );

  return (
    <div className="@container">
      <div className="flex flex-col gap-4 @4xl:gap-6">
        {received.length > 0 ? (
          <CustomHomeSahod
            cutoff={cutoff}
            today={today}
            paydays={received}
            budgets={shownBudgets}
            plan={plan}
            logs={logs}
          />
        ) : (
          <CustomEmptyState
            icon={<CalendarDays />}
            title="No salary yet"
            hint="Set up your salary once, and Tracker adds every payday for you."
            action={<CustomLinkButton href={ROUTES.onboarding}>Set up salary</CustomLinkButton>}
          />
        )}
        <div className="grid grid-cols-1 items-start gap-4 @4xl:grid-cols-2 @4xl:gap-6">
          <div className="flex min-w-0 flex-col gap-3">
            <CustomHomeBudgets rows={shownBudgets.map(toBudgetRow)} />
            {hasBills ? (
              <CustomHomeDues
                dues={dues}
                leftToPay={leftToPay}
                wallets={wallets}
                walletId={walletId}
                today={today}
              />
            ) : null}
          </div>
          <CustomHomeWeek logs={logs} today={today} />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
