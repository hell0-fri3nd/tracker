'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { ChevronRight } from 'lucide-react';

import { getPageTrail } from '@/lib/page-trail';
import { ROUTES } from '@/lib/routes';
import { useHeaderSlotStore } from '@/stores/header-slot-store';

import CustomBackToParent from './custom-back-to-parent';
import CustomLogo from './custom-logo';

const CustomPageTitle = () => {
  const trail = getPageTrail(usePathname());
  const setSlot = useHeaderSlotStore((state) => state.setSlot);
  const page = trail.at(-1);
  const parent = trail.length > 1 ? trail.at(-2) : undefined;
  const parentHref = parent?.href ?? null;

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-3">
      {parent && parentHref !== null ? (
        <CustomBackToParent href={parentHref} parentTitle={parent.title} className="-ml-2 md:hidden" />
      ) : (
        <Link
          href={ROUTES.home}
          aria-label="Tracker, go to Home"
          className="-ml-1 flex size-12 shrink-0 items-center justify-center rounded-lg md:hidden"
        >
          <CustomLogo size={36} title="" />
        </Link>
      )}
      <div className="flex min-w-0 flex-col md:flex-row md:items-center md:gap-1">
        {parent ? (
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center">
            <span className="truncate text-sm leading-5 text-muted-foreground md:hidden">
              {parent.title}
            </span>
            {parentHref === null ? (
              <span className="hidden pr-2 text-lg text-muted-foreground md:inline">
                {parent.title}
              </span>
            ) : (
              <Link
                href={parentHref}
                className="-ml-2 hidden min-h-12 items-center rounded-lg px-2 text-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:bg-muted motion-reduce:transition-none md:flex"
              >
                {parent.title}
              </Link>
            )}
            <ChevronRight
              aria-hidden="true"
              className="hidden size-5 shrink-0 text-muted-foreground md:block"
            />
          </nav>
        ) : null}
        {page ? (
          <h1
            title={page.title}
            className="min-w-0 truncate text-lg leading-6 font-semibold md:px-1"
          >
            {page.title}
          </h1>
        ) : null}
      </div>
      <div ref={setSlot} className="ml-auto flex min-w-0 shrink items-center gap-2" />
    </div>
  );
};

export default CustomPageTitle;
