'use client';

import { usePathname } from 'next/navigation';

import { ChevronDown } from 'lucide-react';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { isBudgetPath } from '@/lib/page-trail';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/stores/sidebar-store';

import CustomNavSubLink from './custom-nav-sub-link';
import { BUDGET_ITEMS, BUDGETS_GROUP } from './nav-items';
import { saveBudgetsState } from './sidebar-state';

type CustomNavBudgetsProps = {
  isInitiallyOpen: boolean;
};

const CustomNavBudgets = ({ isInitiallyOpen }: CustomNavBudgetsProps) => {
  const pathname = usePathname();
  const choice = useSidebarStore((state) => state.budgetsChoice);
  const setChoice = useSidebarStore((state) => state.setBudgetsChoice);
  const isOnBudget = isBudgetPath(pathname);
  const isChoiceHere = choice !== null && choice.pathname === pathname;
  const savedOpen = choice?.isOpen ?? isInitiallyOpen;
  const isOpen = isOnBudget && !isChoiceHere ? true : savedOpen;
  const { label, Icon } = BUDGETS_GROUP;

  const handleOpenChange = (isNext: boolean) => {
    setChoice({ isOpen: isNext, pathname });
    saveBudgetsState(isNext);
  };

  return (
    <Collapsible open={isOpen} onOpenChange={handleOpenChange}>
      <CollapsibleTrigger
        className={cn(
          'group/budgets flex min-h-12 w-full cursor-pointer items-center gap-3 overflow-hidden rounded-lg px-3 text-left text-base whitespace-nowrap transition-colors hover:bg-surface-dark-raised hover:text-surface-dark-foreground motion-reduce:transition-none',
          isOnBudget ? 'font-semibold text-surface-dark-foreground' : 'text-surface-dark-muted',
        )}
      >
        <Icon aria-hidden="true" className="size-6 shrink-0" />
        <span className="min-w-0 flex-1">{label}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 transition-transform duration-200 ease-out group-data-panel-open/budgets:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-ending-style:ease-in data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
        <ul className="ml-6 flex flex-col gap-1 border-l border-surface-dark-raised py-1 pl-3">
          {BUDGET_ITEMS.map(({ href, label: name }) => (
            <li key={href}>
              <CustomNavSubLink href={href} label={name} />
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default CustomNavBudgets;
