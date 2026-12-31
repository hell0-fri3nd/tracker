import Link from 'next/link';

import { ChevronRight } from 'lucide-react';

import CustomIcon from '@/components/custom/custom-icon';
import CustomMoneyFill from '@/components/custom/custom-money-fill';
import { cn } from '@/lib/utils';

import type { HomeBudgetRow } from './budget-rows';

type CustomHomeBudgetLinkProps = {
  row: HomeBudgetRow;
};

const CustomHomeBudgetLink = ({ row }: CustomHomeBudgetLinkProps) => {
  const { name, icon, href, text, percent, isOver } = row;
  const hasBar = percent !== null;
  const spanClasses = hasBar && 'row-span-2 @md:row-span-1';

  return (
    <li>
      <Link
        href={href}
        className="grid min-h-16 grid-cols-[1.5rem_minmax(0,1fr)_auto_1.25rem] items-center gap-x-4 gap-y-2.5 px-5 py-4 text-base transition-colors hover:bg-muted/50 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none @md:grid-cols-[1.5rem_minmax(0,7rem)_minmax(0,1fr)_auto_1.25rem] @md:gap-x-5"
      >
        <span className={cn('col-start-1 row-start-1 flex', spanClasses)}>
          <CustomIcon name={icon} size={20} />
        </span>
        <span className="col-start-2 row-start-1 min-w-0 font-medium wrap-anywhere">{name}</span>
        {hasBar ? (
          <span className="col-span-2 col-start-2 row-start-2 @md:col-span-1 @md:col-start-3 @md:row-start-1">
            <CustomMoneyFill percent={percent} isOver={isOver} className="h-2" />
          </span>
        ) : null}
        <span
          className={cn(
            'col-start-3 row-start-1 text-right tabular-nums @md:col-start-4',
            isOver && 'font-medium text-warning',
          )}
        >
          {text}
        </span>
        <ChevronRight
          aria-hidden="true"
          className={cn(
            'col-start-4 row-start-1 size-5 text-muted-foreground @md:col-start-5',
            spanClasses,
          )}
        />
      </Link>
    </li>
  );
};

export default CustomHomeBudgetLink;
