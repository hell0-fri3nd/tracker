'use client';

import { type ReactNode, useRef } from 'react';

import CustomHeaderSlot from '@/components/custom/custom-header-slot';
import CustomLead from '@/components/custom/custom-lead';
import CustomMoneyFill from '@/components/custom/custom-money-fill';
import { cn } from '@/lib/utils';

import { useIsPast } from '../lib/use-is-past';
import type { BudgetHeadline } from './budget-headline';

type CustomBudgetFrameProps = {
  headline: BudgetHeadline;
  daily: ReactNode;
  categories: ReactNode;
  children: ReactNode;
};

const CustomBudgetFrame = ({ headline, daily, categories, children }: CustomBudgetFrameProps) => {
  const { amount, shortText, longText, percent, isOver } = headline;
  const leadRef = useRef<HTMLDivElement>(null);
  const isPast = useIsPast(leadRef);

  return (
    <div>
      {isPast ? (
        <CustomHeaderSlot>
          <p
            className={cn(
              'text-base font-medium whitespace-nowrap tabular-nums',
              isOver && 'text-warning',
            )}
          >
            <span className="md:hidden">{amount.split('.')[0]}</span>
            <span className="hidden md:inline">{amount}</span>
            <span className="sr-only md:not-sr-only"> {shortText}</span>
          </p>
        </CustomHeaderSlot>
      ) : null}
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        <div className="flex min-w-0 flex-col gap-3">
          <div ref={leadRef} className="flex flex-col gap-2">
            <CustomLead value={amount} words={longText} isWarning={isOver} />
            <CustomMoneyFill percent={percent} isOver={isOver} className="h-3" />
          </div>
          {daily}
        </div>
        <div className="flex min-w-0 flex-col gap-4 pt-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {categories}
        </div>
        <div className="flex min-w-0 flex-col gap-2">{children}</div>
      </div>
    </div>
  );
};

export default CustomBudgetFrame;
