import CustomLinkButton from '@/components/custom/custom-link-button';
import { ROUTES } from '@/lib/routes';

import type { Profile } from '../schemas';

type CustomAccountProps = {
  profile: Profile;
};

const CustomAccount = ({ profile }: CustomAccountProps) => (
  <section
    aria-label="Account"
    className="flex items-center justify-between gap-4 rounded-2xl bg-card py-2 pr-2 pl-4"
  >
    <div className="min-w-0">
      <p className="text-base font-medium wrap-anywhere">{profile.name}</p>
      <p className="text-sm text-muted-foreground wrap-anywhere">{profile.email}</p>
    </div>
    <CustomLinkButton href={ROUTES.signIn} variant="outline">
      Sign out
    </CustomLinkButton>
  </section>
);

export default CustomAccount;
