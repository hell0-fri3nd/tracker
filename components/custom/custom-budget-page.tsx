'use client';

import { type ReactNode, useRef } from 'react';

import { useIsPast } from '@/lib/use-is-past';
import { cn } from '@/lib/utils';

import CustomHeaderSlot from './custom-header-slot';

type CustomBudgetPageProps = {
  headerText: string;
  isOver: boolean;
  lead: ReactNode;
  recent?: ReactNode;
  feature?: ReactNode;
  items: ReactNode;
  more?: ReactNode;
};

const CustomBudgetPage = ({
  headerText,
  isOver,
  lead,
  recent,
  feature,
  items,
  more,
}: CustomBudgetPageProps) => {
  const leadRef = useRef<HTMLDivElement>(null);
  const isPast = useIsPast(leadRef);

  return (
    <>
      {isPast ? (
        <CustomHeaderSlot>
          <p
            className={cn(
              'truncate text-sm font-medium tabular-nums lg:hidden',
              isOver && 'text-warning',
            )}
          >
            {headerText}
          </p>
        </CustomHeaderSlot>
      ) : null}
      <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-6 lg:mx-0 lg:h-[calc(100dvh-var(--spacing-header)-3rem)] lg:min-h-120 lg:max-w-none lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-10">
        <div className="contents lg:flex lg:min-h-0 lg:min-w-0 lg:flex-col lg:gap-6 lg:overflow-y-auto">
          <div ref={leadRef} className="min-w-0">
            {lead}
          </div>
          {recent ? <div className="min-w-0">{recent}</div> : null}
          {feature ? <div className="flex min-w-0 flex-col gap-6">{feature}</div> : null}
          {more ? (
            <div className="order-1 flex min-w-0 flex-col items-stretch gap-2 lg:order-none lg:items-start lg:gap-0">
              {more}
            </div>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-col lg:min-h-0">{items}</div>
      </div>
    </>
  );
};

export default CustomBudgetPage;
