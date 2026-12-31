import type { ReactNode } from 'react';

import CustomIcon from '@/components/custom/custom-icon';
import CustomMoneyFill from '@/components/custom/custom-money-fill';
import { cn } from '@/lib/utils';

import type { CategoryUsage } from '../cutoffs/schemas';
import { getCategoryStatus } from '../lib/category-status';

type CustomCategoryRowProps = {
  category: CategoryUsage;
  children?: ReactNode;
};

const CustomCategoryRow = ({ category, children }: CustomCategoryRowProps) => {
  const { text, percent, isOver } = getCategoryStatus(category);

  return (
    <li className="flex min-h-14 items-center gap-3 border-b py-1 pr-2 pl-4 last:border-b-0">
      <CustomIcon name={category.icon} size={20} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-base">
          <span className="min-w-0 font-medium wrap-anywhere">{category.name}</span>
          <span className={cn('tabular-nums', isOver && 'font-medium text-warning')}>{text}</span>
        </div>
        {percent === null ? null : <CustomMoneyFill percent={percent} isOver={isOver} />}
      </div>
      <div
        role="group"
        aria-label={category.name}
        className="flex shrink-0 items-center gap-2 [&>button]:min-h-12"
      >
        {children}
      </div>
    </li>
  );
};

export default CustomCategoryRow;
