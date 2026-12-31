'use client';

import { useState } from 'react';

import { ChevronDown } from 'lucide-react';

import CustomFoldPanel from '@/components/custom/custom-fold-panel';
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';
import { compareMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

import { useIsPhone } from './use-is-phone';

type CustomSahodDetailsProps = {
  details: { label: string; value: string }[];
};

const CustomSahodDetails = ({ details }: CustomSahodDetailsProps) => {
  const isPhone = useIsPhone();
  const [choice, setChoice] = useState<boolean | null>(null);
  const isUnchosen = choice === null;

  return (
    <Collapsible
      open={choice ?? !isPhone}
      onOpenChange={(isOpen) => setChoice(isOpen)}
      className="grid grid-cols-1 @4xl:min-h-12 @4xl:grid-cols-[auto_minmax(0,1fr)] @4xl:items-center @4xl:gap-x-10"
    >
      <CollapsibleTrigger className="group/toggle flex min-h-12 w-fit cursor-pointer items-center gap-1.5 rounded-lg text-base underline underline-offset-4">
        Where it went
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-5 transition-transform duration-200 ease-out motion-reduce:transition-none',
            isUnchosen
              ? 'md:group-data-panel-open/toggle:rotate-180'
              : 'group-data-panel-open/toggle:rotate-180',
          )}
        />
      </CollapsibleTrigger>
      <CustomFoldPanel className={isUnchosen ? 'max-md:hidden' : undefined}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 @xl:grid-cols-4">
          {details.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd
                className={cn(
                  'text-base tabular-nums wrap-anywhere',
                  compareMoney(value, '0') < 0 && 'text-warning',
                )}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </CustomFoldPanel>
    </Collapsible>
  );
};

export default CustomSahodDetails;
