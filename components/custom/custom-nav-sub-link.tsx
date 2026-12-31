'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { getNavCurrent } from '@/lib/page-trail';
import { cn } from '@/lib/utils';

import { SIDE_STATE_CLASSES } from './nav-state-classes';

type CustomNavSubLinkProps = {
  href: string;
  label: string;
};

const CustomNavSubLink = ({ href, label }: CustomNavSubLinkProps) => {
  const current = getNavCurrent(href, usePathname(), 'sidebar');

  return (
    <Link
      href={href}
      aria-current={current}
      className={cn(
        'flex min-h-11 items-center rounded-lg px-3 text-base whitespace-nowrap transition-colors motion-reduce:transition-none',
        SIDE_STATE_CLASSES[current ? 'active' : 'inactive'],
      )}
    >
      {label}
    </Link>
  );
};

export default CustomNavSubLink;
