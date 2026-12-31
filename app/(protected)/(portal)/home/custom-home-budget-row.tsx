'use client';

import Link from 'next/link';

import { ChevronDown } from 'lucide-react';

import CustomFoldPanel from '@/components/custom/custom-fold-panel';
import CustomIcon from '@/components/custom/custom-icon';
import CustomMoneyFill from '@/components/custom/custom-money-fill';
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

import type { HomeBudgetRow } from './budget-rows';

type CustomHomeBudgetRowProps = {
  row: HomeBudgetRow;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

const CustomHomeBudgetRow = ({ row, isOpen, onOpenChange }: CustomHomeBudgetRowProps) => {
  const { name, icon, href, text, percent, isOver, items } = row;

  return (
    <li className="border-b last:border-b-0">
      <Collapsible open={isOpen} onOpenChange={(isNext) => onOpenChange(isNext)}>
        <CollapsibleTrigger className="group/row grid min-h-14 w-full cursor-pointer grid-cols-[1.5rem_minmax(0,1fr)_auto_1.5rem] items-center gap-x-3 gap-y-1 px-4 py-2 text-left text-base transition-colors hover:bg-muted/50 motion-reduce:transition-none @xl:min-h-16 @xl:grid-cols-[1.5rem_minmax(0,8rem)_minmax(0,1fr)_8.5rem_1.5rem] @xl:gap-y-1.5 @xl:py-3">
          <CustomIcon name={icon} size={20} />
          <span className="min-w-0 font-medium wrap-anywhere">{name}</span>
          <span className="col-span-2 col-start-2 row-start-2 @xl:col-span-1 @xl:col-start-3 @xl:row-start-1">
            <CustomMoneyFill percent={percent} isOver={isOver} className="h-2.5" />
          </span>
          <span
            className={cn('text-right tabular-nums', isOver && 'font-medium text-warning')}
          >
            {text}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="col-start-4 row-start-1 size-5 justify-self-end text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/row:rotate-180 motion-reduce:transition-none @xl:col-start-5"
          />
        </CollapsibleTrigger>
        <CustomFoldPanel>
          <div className="pr-13 pb-2 pl-13">
            <ul>
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex min-h-12 items-center justify-between gap-4 text-base text-muted-foreground"
                >
                  <span className="min-w-0 wrap-anywhere">{item.name}</span>
                  <span
                    className={cn(
                      'shrink-0 tabular-nums',
                      item.isOver && 'font-medium text-warning',
                    )}
                  >
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href={href}
              className="flex min-h-12 w-fit items-center rounded-lg text-base underline underline-offset-4"
            >
              Open {name}
            </Link>
          </div>
        </CustomFoldPanel>
      </Collapsible>
    </li>
  );
};

export default CustomHomeBudgetRow;
