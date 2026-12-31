import type { ReactNode } from 'react';

import { ChevronDown } from 'lucide-react';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { formatPeso, subtractMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

import type { LogDay } from '../lib/log-days';

type CustomLogDayProps = {
  day: LogDay;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  children: ReactNode;
};

const CustomLogDay = ({ day, isOpen, onOpenChange, children }: CustomLogDayProps) => (
  <Collapsible
    open={isOpen}
    onOpenChange={onOpenChange}
    className="border-t p-2 first:border-t-0"
  >
    <h3>
      <CollapsibleTrigger className="group/day grid min-h-14 w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto_1.5rem] items-center gap-x-4 rounded-xl px-3 py-2 md:px-4 text-left transition-colors hover:bg-muted focus-visible:-outline-offset-2 motion-reduce:transition-none @xl:grid-cols-[11.5rem_minmax(0,1fr)_auto_1.5rem]">
        <span className="flex flex-wrap items-baseline gap-x-2 *:whitespace-nowrap">
          <span className="text-base font-medium">{day.label}</span>
          <span className="text-sm text-muted-foreground tabular-nums">{day.shortDate}</span>
        </span>
        <span className="hidden truncate text-sm text-muted-foreground group-data-panel-open/day:invisible @xl:block">
          {day.preview}
        </span>
        <span className="flex flex-col text-right tabular-nums">
          <span
            className={cn(
              'text-base',
              day.isSpending ? 'font-medium text-warning' : 'text-muted-foreground',
            )}
          >
            {day.isSpending ? formatPeso(subtractMoney('0', day.amount)) : formatPeso(day.amount)}
            {day.isSpending ? <span className="sr-only"> spent</span> : null}
          </span>
          {day.note ? <span className="text-sm text-muted-foreground">{day.note}</span> : null}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-6 text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/day:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
    </h3>
    <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-ending-style:ease-in data-starting-style:h-0 motion-reduce:transition-none">
      <ul className="flex flex-col gap-2 pt-2 pb-1 @3xl:grid @3xl:grid-cols-2 @3xl:gap-x-4 @3xl:*:only:col-span-2">{children}</ul>
    </CollapsibleContent>
  </Collapsible>
);

export default CustomLogDay;
