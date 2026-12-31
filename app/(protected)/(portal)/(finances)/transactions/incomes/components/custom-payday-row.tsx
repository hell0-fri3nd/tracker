import type { ReactNode } from 'react';

import { ChevronDown } from 'lucide-react';

import CustomFoldPanel from '@/components/custom/custom-fold-panel';
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';

type CustomPaydayRowProps = {
  label: string;
  value: ReactNode;
  children: ReactNode;
};

const CustomPaydayRow = ({ label, value, children }: CustomPaydayRowProps) => (
  <li>
    <Collapsible>
      <CollapsibleTrigger className="group/payday flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left md:px-4 text-base transition-colors hover:bg-muted/50 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none">
        <span className="min-w-0 flex-1 wrap-anywhere">{label}</span>
        <span className="shrink-0 text-right tabular-nums">{value}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/payday:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CustomFoldPanel>
        <div className="flex flex-col gap-4 px-3 pt-2 pb-4 md:px-4">{children}</div>
      </CustomFoldPanel>
    </Collapsible>
  </li>
);

export default CustomPaydayRow;
