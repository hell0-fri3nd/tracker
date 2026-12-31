import type { ReactNode } from 'react';

import { ChevronDown } from 'lucide-react';

import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';

import CustomFoldPanel from './custom-fold-panel';

type CustomFoldProps = {
  title: string;
  note?: string;
  trailing?: ReactNode;
  children: ReactNode;
};

const CustomFold = ({ title, note, trailing, children }: CustomFoldProps) => (
  <Collapsible className="overflow-hidden rounded-2xl bg-card">
    <CollapsibleTrigger className="group/fold flex min-h-12 w-full cursor-pointer touch-manipulation items-center gap-3 rounded-2xl px-4 py-2 text-left text-base transition-colors hover:bg-muted/50 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none">
      <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
        <span className="font-medium">{title}</span>
        {note ? <span className="text-sm text-muted-foreground wrap-anywhere">{note}</span> : null}
      </span>
      {trailing ? <span className="shrink-0 tabular-nums">{trailing}</span> : null}
      <ChevronDown
        aria-hidden="true"
        className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/fold:rotate-180 motion-reduce:transition-none"
      />
    </CollapsibleTrigger>
    <CustomFoldPanel>{children}</CustomFoldPanel>
  </Collapsible>
);

export default CustomFold;
