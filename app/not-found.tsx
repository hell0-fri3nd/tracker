import type { Metadata } from 'next';

import { SearchX } from 'lucide-react';

import CustomLinkButton from '@/components/custom/custom-link-button';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = { title: 'Page not found' };

const NotFoundPage = () => (
  <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-6 px-4 text-center">
    <SearchX className="size-6 text-muted-foreground" />
    <div className="flex flex-col gap-1">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-base text-muted-foreground">
        The link may be wrong, or the page was removed.
      </p>
    </div>
    <CustomLinkButton href={ROUTES.home}>Go to Home</CustomLinkButton>
  </main>
);

export default NotFoundPage;
