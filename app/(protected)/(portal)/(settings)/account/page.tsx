import type { Metadata } from 'next';

import CustomSettingsTabs from '@/components/custom/custom-settings-tabs';

import CustomAccount from './components/custom-account';
import CustomClearData from './components/custom-clear-data';
import CustomDeleteAccount from './components/custom-delete-account';
import { countAccountData, getProfile } from './interface';
import { describeData } from './lib/data-summary';

export const metadata: Metadata = { title: 'Account' };

const AccountPage = async () => {
  const [profile, counts] = await Promise.all([getProfile(), countAccountData()]);
  const summary = describeData(counts);

  return (
    <div className="flex flex-col gap-6">
      <CustomSettingsTabs current="account" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-lg font-medium wrap-anywhere">{profile.name}</p>
        <p className="text-sm text-muted-foreground wrap-anywhere">
          Signed in with Google as {profile.email}.
        </p>
      </div>
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
        <CustomAccount profile={profile} />
        {/* Both ways to lose data share one column, the milder one first. */}
        <div className="flex min-w-0 flex-col gap-6">
          <CustomClearData summary={summary} />
          <CustomDeleteAccount summary={summary} />
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
