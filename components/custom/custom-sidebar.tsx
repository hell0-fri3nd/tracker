'use client';

import Link from 'next/link';

import { Plus } from 'lucide-react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/stores/sidebar-store';

import CustomExpenseLink from './custom-expense-link';
import CustomLogo from './custom-logo';
import CustomNavList from './custom-nav-list';
import { SIDEBAR_LABEL_CLASSES } from './sidebar-label-classes';

type CustomSidebarProps = {
  isInitiallyCollapsed?: boolean;
  isBudgetsInitiallyOpen?: boolean;
};

const CustomSidebar = ({
  isInitiallyCollapsed = false,
  isBudgetsInitiallyOpen = false,
}: CustomSidebarProps) => {
  const isCollapsed = useSidebarStore((state) => state.isCollapsed) ?? isInitiallyCollapsed;

  return (
    <div
      data-collapsed={isCollapsed ? '' : undefined}
      className={cn(
        'group/sidebar sticky top-0 hidden h-dvh shrink-0 transition-[width] duration-200 ease-out motion-reduce:transition-none lg:block',
        isCollapsed ? 'w-20' : 'w-60',
      )}
    >
      <nav
        aria-label="Main"
        className="flex h-full flex-col bg-surface-dark text-surface-dark-foreground"
      >
        <div className="flex h-header shrink-0 items-center border-b border-surface-dark-raised px-4">
          <Link
            href={ROUTES.home}
            aria-label="Tracker, go to Home"
            className="flex h-12 min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-lg text-lg font-semibold"
          >
            <CustomLogo size={44} title="" className="shrink-0" />
            <span className={SIDEBAR_LABEL_CLASSES}>Tracker</span>
          </Link>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto px-4 py-5">
          <Tooltip disabled={!isCollapsed}>
            <TooltipTrigger
              render={
                <CustomExpenseLink className="flex min-h-12 shrink-0 items-center gap-3 overflow-hidden rounded-lg bg-brand-bright px-3 text-base font-medium text-foreground transition-colors hover:bg-brand-bright/90 motion-reduce:transition-none" />
              }
            >
              <Plus aria-hidden="true" className="size-6 shrink-0" />
              <span className={SIDEBAR_LABEL_CLASSES}>Add expense</span>
            </TooltipTrigger>
            <TooltipContent side="right">Add expense</TooltipContent>
          </Tooltip>
          <CustomNavList
            variant="sidebar"
            isCollapsed={isCollapsed}
            isBudgetsInitiallyOpen={isBudgetsInitiallyOpen}
          />
        </div>
      </nav>
    </div>
  );
};

export default CustomSidebar;
