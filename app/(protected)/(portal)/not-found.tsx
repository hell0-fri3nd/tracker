import { SearchX } from 'lucide-react';

import CustomLinkButton from '@/components/custom/custom-link-button';
import { ROUTES } from '@/lib/routes';

const PortalNotFound = () => (
  <div className="flex flex-col items-center gap-6 py-12 text-center">
    <SearchX className="size-6 text-muted-foreground" />
    <div className="flex max-w-md flex-col gap-1">
      <h1 className="text-lg font-semibold">Page not found</h1>
      <p className="text-base text-muted-foreground">
        The link may be wrong, or the page was removed.
      </p>
    </div>
    <CustomLinkButton href={ROUTES.home}>Go to Home</CustomLinkButton>
  </div>
);

export default PortalNotFound;
