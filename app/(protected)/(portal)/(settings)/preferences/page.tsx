import type { Metadata } from 'next';

import { listPaydaySetups } from '@/app/(protected)/(portal)/(finances)/income/interface';
import CustomSettingsTabs from '@/components/custom/custom-settings-tabs';

import CustomPreferencesView from './components/custom-preferences-view';
import { getPreference, getSplitMode, listBudgets } from './interface';

export const metadata: Metadata = { title: 'Preferences' };

const PreferencesPage = async () => {
  const [setups, budgets, mode, preference] = await Promise.all([
    listPaydaySetups(),
    listBudgets(),
    getSplitMode(),
    getPreference(),
  ]);
  const next = setups
    .filter(({ isOn }) => isOn)
    .toSorted((first, second) => first.nextDate.localeCompare(second.nextDate))[0];

  return (
    <div className="flex flex-col gap-6">
      <CustomSettingsTabs current="preferences" />
      <CustomPreferencesView
        budgets={budgets}
        mode={mode}
        takeHome={next?.takeHome ?? '0.00'}
        receivedOn={next?.nextDate ?? null}
        startsOn={next?.nextDate ?? null}
        homeLayout={preference.homeLayout}
        isScoldingOn={preference.isScoldingOn}
      />
    </div>
  );
};

export default PreferencesPage;
