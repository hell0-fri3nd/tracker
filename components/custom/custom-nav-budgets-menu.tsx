'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Check } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getNavCurrent, isBudgetPath } from '@/lib/page-trail';
import { cn } from '@/lib/utils';

import { BUDGET_ITEMS, BUDGETS_GROUP } from './nav-items';
import { SIDE_STATE_CLASSES } from './nav-state-classes';
import { SIDEBAR_LABEL_CLASSES } from './sidebar-label-classes';

const LAYOUT_CLASSES = {
  sidebar: 'h-12 w-full gap-3 overflow-hidden rounded-lg px-3 text-base',
  rail: 'min-h-16 w-full flex-col justify-center gap-1 rounded-lg px-1 text-xs',
} as const;

type CustomNavBudgetsMenuProps = {
  variant: keyof typeof LAYOUT_CLASSES;
};

const CustomNavBudgetsMenu = ({ variant }: CustomNavBudgetsMenuProps) => {
  const pathname = usePathname();
  const isOnBudget = isBudgetPath(pathname);
  const { label, Icon } = BUDGETS_GROUP;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className={cn(
          'flex cursor-pointer items-center transition-colors aria-expanded:bg-surface-dark-raised aria-expanded:text-surface-dark-foreground motion-reduce:transition-none',
          LAYOUT_CLASSES[variant],
          SIDE_STATE_CLASSES[isOnBudget ? 'active' : 'inactive'],
        )}
      >
        <Icon aria-hidden="true" className="size-6 shrink-0" />
        <span className={cn(variant === 'sidebar' && SIDEBAR_LABEL_CLASSES)}>{label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="right"
        align="start"
        sideOffset={12}
        className="w-56 rounded-xl border border-input bg-card p-1 shadow-none ring-0 duration-200"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 py-2 text-sm">{label}</DropdownMenuLabel>
          {BUDGET_ITEMS.map(({ href, label: name, Icon: ItemIcon }) => {
            const current = getNavCurrent(href, pathname, 'sidebar');

            return (
              <DropdownMenuItem
                key={href}
                aria-current={current}
                className={cn(
                  'min-h-12 cursor-pointer gap-3 rounded-lg px-3 text-base',
                  current && 'font-semibold',
                )}
                render={<Link href={href} />}
              >
                <ItemIcon aria-hidden="true" className="size-6 shrink-0" />
                <span className="flex-1">{name}</span>
                {current ? <Check aria-hidden="true" className="size-6" /> : null}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default CustomNavBudgetsMenu;
