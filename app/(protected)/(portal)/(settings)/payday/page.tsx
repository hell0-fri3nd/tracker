import type { Metadata } from 'next';

import { CalendarDays } from 'lucide-react';

import { listPaydaySetups } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { listWallets } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLead from '@/components/custom/custom-lead';
import CustomLinkButton from '@/components/custom/custom-link-button';
import CustomSettingsTabs from '@/components/custom/custom-settings-tabs';
import { addMoney, formatPeso } from '@/lib/money';
import { SETTINGS_EDITS } from '@/lib/routes';
import { getToday } from '@/lib/today';

import CustomAddPayday from './components/custom-add-payday';
import CustomPayMonth from './components/custom-pay-month';
import CustomPaydayEditor from './components/custom-payday-editor';
import { NEW_PAYDAY_ID } from './lib/new-payday';
import { formatPaydayDate } from './lib/payday-date';

export const metadata: Metadata = { title: 'Payday' };

const countPaydays = (count: number): string => (count === 1 ? '1 payday' : `${count} paydays`);

const PaydayPage = async () => {
  const [setups, wallets] = await Promise.all([listPaydaySetups(), listWallets()]);
  const today = getToday();
  const pickerWallets = wallets.map(({ id, name, icon }) => ({ id, name, icon }));
  const walletIcons = Object.fromEntries(wallets.map(({ id, icon }) => [id, icon]));
  const editor = <CustomPaydayEditor setups={setups} wallets={pickerWallets} today={today} />;

  if (setups.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <CustomSettingsTabs current="payday" />
        <CustomEmptyState
          icon={<CalendarDays />}
          title="No payday yet"
          hint="Add the day your salary comes, and Tracker adds every payday for you."
          action={
            <CustomLinkButton href={`${SETTINGS_EDITS.salary}&id=${NEW_PAYDAY_ID}`}>
              Add a payday
            </CustomLinkButton>
          }
        />
        {editor}
      </div>
    );
  }

  const onSetups = setups.filter(({ isOn }) => isOn);
  const next = onSetups.map(({ nextDate }) => nextDate).toSorted()[0];

  return (
    <div className="flex flex-col gap-6">
      <CustomSettingsTabs current="payday" />
      {next ? (
        <CustomLead value={formatPeso(addMoney(...onSetups.map(({ takeHome }) => takeHome)))}>
          <p className="text-sm text-muted-foreground">
            Take-home pay in a month, from {countPaydays(onSetups.length)}. The next one is{' '}
            {formatPaydayDate(next)}.
          </p>
        </CustomLead>
      ) : (
        <CustomLead value="No payday is on">
          <p className="text-sm text-muted-foreground">
            Your budgets get money only from other income until you turn one on.
          </p>
        </CustomLead>
      )}
      <CustomPayMonth setups={setups} walletIcons={walletIcons} />
      {setups.length === 1 ? <CustomAddPayday /> : null}
      {editor}
    </div>
  );
};

export default PaydayPage;
