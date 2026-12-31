import type { ReactNode } from 'react';

import { CollapsibleContent } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

type CustomFoldPanelProps = {
  children: ReactNode;
  className?: string;
};

const CustomFoldPanel = ({ children, className }: CustomFoldPanelProps) => (
  <CollapsibleContent
    className={cn(
      'h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-ending-style:ease-in data-starting-style:h-0 motion-reduce:transition-none',
      className,
    )}
  >
    {children}
  </CollapsibleContent>
);

export default CustomFoldPanel;
