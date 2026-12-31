'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { getPageTrail } from '@/lib/page-trail';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { useHeaderSlotStore } from '@/stores/header-slot-store';

import CustomLogo from './custom-logo';

const CustomPageTitle = () => {
  const trail = getPageTrail(usePathname());
  const setSlot = useHeaderSlotStore((state) => state.setSlot);
  const page = trail.at(-1);
  const parent = trail.length > 1 ? trail.at(-2) : undefined;
  const parentHref = parent?.href ?? null;

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      {parentHref === null ? (
        <Link
          href={ROUTES.home}
          aria-label="Tracker, go to Home"
          className="flex size-12 shrink-0 items-center rounded-lg md:hidden"
        >
          <CustomLogo size={40} title="" />
        </Link>
      ) : null}
      {parent ? (
        <nav
          aria-label="Parent page"
          className={cn(
            'shrink-0 items-center md:-mr-1.5',
            parentHref === null ? 'hidden md:flex' : 'flex',
          )}
        >
          {parentHref === null ? (
            <span className="text-base text-muted-foreground">{parent.title}</span>
          ) : (
            <Link
              href={parentHref}
              className="-ml-1.5 flex min-h-12 items-center rounded-lg pr-1.5 text-base text-muted-foreground hover:text-foreground hover:underline active:bg-muted md:ml-0 md:px-1.5"
            >
              <ChevronLeft aria-hidden="true" className="size-6 shrink-0 md:hidden" />
              {parent.title}
            </Link>
          )}
          <ChevronRight
            aria-hidden="true"
            className="ml-1 hidden size-5 shrink-0 text-muted-foreground md:block"
          />
        </nav>
      ) : null}
      {page ? (
        <h1 title={page.title} className="min-w-0 truncate text-xl font-semibold md:text-2xl">
          {page.title}
        </h1>
      ) : null}
      <div ref={setSlot} className="ml-auto flex min-w-0 shrink items-center gap-2" />
    </div>
  );
};

export default CustomPageTitle;
