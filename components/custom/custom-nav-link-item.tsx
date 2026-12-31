import type { ComponentProps, ReactNode } from 'react';
import Link from 'next/link';

import { cn } from '@/lib/utils';

import CustomNavPill from './custom-nav-pill';
import { SIDEBAR_LABEL_CLASSES } from './sidebar-label-classes';

const LAYOUT_CLASSES = {
  sidebar: 'min-h-12 gap-3 overflow-hidden rounded-lg px-3 text-base',
  rail: 'min-h-16 flex-col justify-center gap-1 rounded-lg px-1 text-xs',
  bar: 'min-h-14 flex-col justify-center gap-1 rounded-lg text-xs',
} as const;

const SIDE_STATE_CLASSES = {
  active: 'bg-surface-dark-raised font-medium text-surface-dark-foreground',
  inactive: 'text-surface-dark-muted hover:bg-surface-dark-raised hover:text-surface-dark-foreground',
} as const;

const STATE_CLASSES = {
  sidebar: SIDE_STATE_CLASSES,
  rail: SIDE_STATE_CLASSES,
  bar: {
    active: 'font-semibold text-foreground',
    inactive: 'text-muted-foreground active:text-foreground',
  },
} as const;

export type CustomNavLinkItemProps = Omit<ComponentProps<typeof Link>, 'href' | 'children'> & {
  href: string;
  label: string;
  icon: ReactNode;
  variant: 'sidebar' | 'rail' | 'bar';
  current?: 'page' | 'true';
};

const CustomNavLinkItem = ({
  href,
  label,
  icon,
  variant,
  current,
  className,
  ...props
}: CustomNavLinkItemProps) => (
  <Link
    {...props}
    href={href}
    aria-current={current}
    className={cn(
      'flex items-center transition-colors motion-reduce:transition-none',
      LAYOUT_CLASSES[variant],
      STATE_CLASSES[variant][current ? 'active' : 'inactive'],
      className,
    )}
  >
    {variant === 'bar' ? <CustomNavPill isActive={Boolean(current)}>{icon}</CustomNavPill> : icon}
    <span className={cn(variant === 'sidebar' && SIDEBAR_LABEL_CLASSES)}>{label}</span>
  </Link>
);

export default CustomNavLinkItem;
