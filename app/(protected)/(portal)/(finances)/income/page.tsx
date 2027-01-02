import type { Metadata } from 'next';

import { CalendarDays } from 'lucide-react';

import { listWallets } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLinkButton from '@/components/custom/custom-link-button';
import { monthOf } from '@/lib/dates';
import { ROUTES } from '@/lib/routes';
import { getToday } from '@/lib/today';

import CustomIncomeLead from './components/custom-income-lead';
import CustomIncomeView from './components/custom-income-view';
import { getCurrentCutoff, listPaydays, listPaydaySetups } from './interface';
import { groupPaydays, listUnassigned } from './lib/payday-groups';

export const metadata: Metadata = { title: 'Income' };

const IncomePage = async () => {
  const [paydays, setups, { cutoff }, wallets, budgets] = await Promise.all([
    listPaydays(),
    listPaydaySetups(),
    getCurrentCutoff(),
    listWallets(),
    listBudgets(),
  ]);
  const today = getToday();

  if (paydays.length === 0) {
    return (
      <CustomEmptyState
        icon={<CalendarDays />}
        title="No salary yet"
        hint="Set up your salary once, and Tracker adds every payday for you."
        action={<CustomLinkButton href={ROUTES.payday}>Set up salary</CustomLinkButton>}
      />
    );
  }

  const current = paydays.find(({ id, isUpcoming }) => id === cutoff.incomeId && !isUpcoming);
  const groups = groupPaydays(paydays, current ? cutoff.start : today);
  const next = groups.comingUp.find(({ isDefault }) => isDefault);
  const onDays = setups.filter(({ isOn }) => isOn).map(({ day }) => day);
  const unassigned = listUnassigned(paydays);
  const isAllOff = onDays.length === 0;
  const defaultPickedId =
    current?.id ?? groups.thisPeriod[0]?.id ?? groups.comingUp[0]?.id ?? paydays[0]?.id ?? '';

  return (
    <CustomIncomeView
      lead={<CustomIncomeLead next={next} current={current} onDays={onDays} today={today} />}
      paydays={paydays}
      groups={groups}
      unassigned={unassigned}
      defaultPickedId={defaultPickedId}
      openMonth={monthOf(today)}
      budgets={budgets.map(({ id, name, percent, amount }) => ({ id, name, percent, amount }))}
      wallets={wallets.map(({ id, name, icon }) => ({ id, name, icon }))}
      walletId={setups[0]?.walletId ?? wallets[0]?.id ?? ''}
      today={today}
      isAddPrimary={unassigned.length === 0}
      settingsLink={
        isAllOff ? (
          <CustomLinkButton href={ROUTES.payday} variant="outline">
            Open Payday settings
          </CustomLinkButton>
        ) : null
      }
    />
  );
};

export default IncomePage;
