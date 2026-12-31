import { type SettingsPage, SETTINGS_PAGES } from '@/lib/settings-pages';

import CustomViewTabs from './custom-view-tabs';

type CustomSettingsTabsProps = {
  current: SettingsPage;
};

const CustomSettingsTabs = ({ current }: CustomSettingsTabsProps) => (
  <CustomViewTabs
    label="Settings"
    tabs={SETTINGS_PAGES.map(({ page, href, label }) => ({ href, label, isActive: page === current }))}
  />
);

export default CustomSettingsTabs;
