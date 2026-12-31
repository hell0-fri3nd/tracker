'use client';

import { ChevronDown } from 'lucide-react';

import CustomFoldPanel from '@/components/custom/custom-fold-panel';
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

type CustomWhereItWentProps = {
  details: { label: string; value: string; isMinus: boolean }[];
};

const CustomWhereItWent = ({ details }: CustomWhereItWentProps) => (
  <Collapsible defaultOpen className="flex min-w-0 flex-col">
    <CollapsibleTrigger className="group/toggle flex min-h-12 w-fit cursor-pointer items-center gap-1.5 rounded-lg text-base font-medium active:bg-muted">
      Where it went
      <ChevronDown
        aria-hidden="true"
        className="size-5 transition-transform duration-200 ease-out group-data-panel-open/toggle:rotate-180 motion-reduce:transition-none"
      />
    </CollapsibleTrigger>
    <CustomFoldPanel>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 pb-1 @xl:grid-cols-4">
        {details.map(({ label, value, isMinus }) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className={cn('text-base tabular-nums wrap-anywhere', isMinus && 'text-warning')}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </CustomFoldPanel>
  </Collapsible>
);

export default CustomWhereItWent;
