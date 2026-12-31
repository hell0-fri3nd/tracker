'use client';

import { type ReactNode, type TransitionEvent, useState } from 'react';

import { ChevronDown } from 'lucide-react';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

type CustomMoreDetailsProps = {
  children: ReactNode;
  label?: string;
  preview?: string;
  isInitiallyOpen?: boolean;
  hasError?: boolean;
};

const CustomMoreDetails = ({
  children,
  label = 'More details',
  preview,
  isInitiallyOpen = false,
  hasError = false,
}: CustomMoreDetailsProps) => {
  const [isOpen, setIsOpen] = useState(isInitiallyOpen);
  if (hasError && !isOpen) setIsOpen(true);

  const handleRevealed = ({ currentTarget, target }: TransitionEvent<HTMLDivElement>) => {
    if (isOpen && target === currentTarget) currentTarget.scrollIntoView({ block: 'nearest' });
  };

  return (
    <Collapsible className="-my-2" open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="group/details flex min-h-12 w-full cursor-pointer items-center gap-2 rounded-xl text-left text-base transition-colors hover:bg-muted motion-reduce:transition-none">
        <ChevronDown
          aria-hidden="true"
          className="size-6 shrink-0 -rotate-90 text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/details:rotate-0 motion-reduce:transition-none"
        />
        <span className="shrink-0">{label}</span>
        {preview && !isOpen ? (
          <span className="ml-auto truncate pr-2 text-sm text-muted-foreground">{preview}</span>
        ) : null}
      </CollapsibleTrigger>
      <CollapsibleContent
        className="-mx-1 h-(--collapsible-panel-height) overflow-hidden scroll-mb-40 px-1 transition-[height] duration-200 ease-out data-ending-style:h-0 data-ending-style:ease-in data-starting-style:h-0"
        onTransitionEnd={handleRevealed}
      >
        <div className="flex flex-col gap-6 pt-2 pb-3">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default CustomMoreDetails;
