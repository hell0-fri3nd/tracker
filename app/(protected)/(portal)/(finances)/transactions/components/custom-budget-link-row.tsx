import Link from 'next/link';

import { ChevronRight } from 'lucide-react';

import CustomIcon from '@/components/custom/custom-icon';
import CustomMoneyFill from '@/components/custom/custom-money-fill';
import { getBudgetRoute } from '@/lib/routes';
import { cn } from '@/lib/utils';

import type { BudgetUsage } from '../cutoffs/schemas';
import { getBudgetHeadline } from './budget-headline';

type CustomBudgetLinkRowProps = {
  budget: BudgetUsage;
  end: string;
};

const CustomBudgetLinkRow = ({ budget, end }: CustomBudgetLinkRowProps) => {
  const { rowText, percent, isOver } = getBudgetHeadline(budget, end);

  return (
    <li className="border-b last:border-b-0">
      <Link
        href={getBudgetRoute(budget.name)}
        className="grid min-h-16 grid-cols-[1.5rem_minmax(0,1fr)_auto_1.5rem] items-center gap-x-3 gap-y-1.5 px-4 py-3 text-base transition-colors hover:bg-muted/50 focus-visible:-outline-offset-2 motion-reduce:transition-none @xl:grid-cols-[1.5rem_minmax(0,8rem)_minmax(0,1fr)_8.5rem_1.5rem]"
      >
        <CustomIcon name={budget.icon} size={20} />
        <span className="min-w-0 font-medium wrap-anywhere">{budget.name}</span>
        <span className="col-span-2 col-start-2 row-start-2 @xl:col-span-1 @xl:col-start-3 @xl:row-start-1">
          <CustomMoneyFill percent={percent} isOver={isOver} className="h-2.5" />
        </span>
        <span className={cn('text-right tabular-nums', isOver && 'font-medium text-warning')}>
          {rowText}
        </span>
        <ChevronRight
          aria-hidden="true"
          className="col-start-4 row-start-1 size-5 justify-self-end text-muted-foreground @xl:col-start-5"
        />
      </Link>
    </li>
  );
};

export default CustomBudgetLinkRow;
