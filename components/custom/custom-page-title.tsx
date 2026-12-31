'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { getPageTrail } from '@/lib/page-trail';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { useHeaderSlotStore } from '@/stores/header-slot-store';

import CustomLogo from './custom-logo';

type CustomPageTitleProps = {
  budgetNames: string[];
};

const CustomPageTitle = ({ budgetNames }: CustomPageTitleProps) => {
  const trail = getPageTrail(usePathname(), budgetNames);
  const setSlot = useHeaderSlotStore((state) => state.setSlot);
  const page = trail.at(-1);
  const parents = trail.slice(0, -1);

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      {parents.length > 0 ? (
        <nav aria-label="Parent pages" className="shrink-0 md:-mr-1.5">
          <ol className="flex items-center">
            {parents.map(({ title, href }, position) => (
              <li
                key={href}
                className={cn(
                  'items-center',
                  position < parents.length - 1 ? 'hidden md:flex' : 'flex',
                )}
              >
                <Link
                  href={href}
                  className="-ml-1.5 flex min-h-12 items-center rounded-lg pr-1.5 text-base text-muted-foreground hover:text-foreground hover:underline md:ml-0 md:px-1.5"
                >
                  <ChevronLeft aria-hidden="true" className="size-6 shrink-0 md:hidden" />
                  {title}
                </Link>
                <ChevronRight
                  aria-hidden="true"
                  className="hidden size-5 shrink-0 text-muted-foreground md:block"
                />
              </li>
            ))}
          </ol>
        </nav>
      ) : (
        <Link
          href={ROUTES.home}
          aria-label="Tracker, go to Home"
          className="flex size-12 shrink-0 items-center rounded-lg md:hidden"
        >
          <CustomLogo size={40} title="" />
        </Link>
      )}
      {page ? (
        <h1 title={page.title} className="min-w-0 truncate text-2xl font-semibold">
          {page.title}
        </h1>
      ) : null}
      <div ref={setSlot} className="ml-auto flex shrink-0 items-center gap-2" />
    </div>
  );
};

export default CustomPageTitle;
