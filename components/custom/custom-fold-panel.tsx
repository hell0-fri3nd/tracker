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
      'transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-ending-style:ease-in data-starting-style:opacity-0 motion-reduce:transition-none',
      className,
    )}
  >
    {children}
  </CollapsibleContent>
);

export default CustomFoldPanel;
