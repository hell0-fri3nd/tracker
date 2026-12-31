'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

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

  const panelRef = useRef<HTMLDivElement>(null);
  const isFirstOpenRef = useRef(isInitiallyOpen);

  useEffect(() => {
    if (!isOpen || isFirstOpenRef.current) {
      isFirstOpenRef.current = false;
      return;
    }
    const frame = requestAnimationFrame(() =>
      panelRef.current?.scrollIntoView({ block: 'nearest' }),
    );
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  return (
    <Collapsible className="-my-2" open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="group/details flex min-h-12 w-full cursor-pointer touch-manipulation items-center gap-2 rounded-xl text-left text-base transition-colors hover:bg-muted active:bg-muted motion-reduce:transition-none">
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
        ref={panelRef}
        className="-mx-1 scroll-mb-40 px-1 transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-ending-style:ease-in data-starting-style:opacity-0 motion-reduce:transition-none"
      >
        <div className="flex flex-col gap-6 pt-2 pb-3">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default CustomMoreDetails;
