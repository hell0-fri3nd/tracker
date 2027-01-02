'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { getNavCurrent } from '@/lib/page-trail';
import { cn } from '@/lib/utils';

import type { NavItem } from './nav-items';
import { SIDE_STATE_CLASSES } from './nav-state-classes';

type CustomNavSubLinkProps = NavItem;

const CustomNavSubLink = ({ href, label, Icon }: CustomNavSubLinkProps) => {
  const current = getNavCurrent(href, usePathname(), 'sidebar');

  return (
    <Link
      href={href}
      aria-current={current}
      className={cn(
        'flex h-12 min-w-0 items-center gap-3 overflow-hidden rounded-lg px-3 text-base whitespace-nowrap focus-visible:-outline-offset-2 transition-colors motion-reduce:transition-none',
        SIDE_STATE_CLASSES[current ? 'active' : 'inactive'],
      )}
    >
      <Icon aria-hidden="true" className="size-6 shrink-0" />
      {label}
    </Link>
  );
};

export default CustomNavSubLink;
