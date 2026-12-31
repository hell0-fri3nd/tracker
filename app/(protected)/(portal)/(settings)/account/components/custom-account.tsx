import CustomSection from '@/components/custom/custom-section';

import type { Profile } from '../schemas';
import CustomAvatar from './custom-avatar';

type CustomAccountProps = {
  profile: Profile;
};

const CustomAccount = ({ profile }: CustomAccountProps) => (
  <CustomSection title="Your account">
    <div className="flex flex-col gap-4 rounded-2xl bg-card p-4">
      <div className="flex min-w-0 items-center gap-3">
        <CustomAvatar profile={profile} />
        <div className="min-w-0">
          <p className="text-base font-medium wrap-anywhere">{profile.name}</p>
          <p className="text-sm text-muted-foreground wrap-anywhere">{profile.email}</p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Your name and email come from Google. Change them in your Google account.
      </p>
    </div>
  </CustomSection>
);

export default CustomAccount;
