import Link from 'next/link';

import { ChevronLeft } from 'lucide-react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import { ICON_BUTTON_CLASSES } from './icon-button-classes';

type CustomBackToParentProps = {
  href: string;
  parentTitle: string;
  className?: string;
};

const CustomBackToParent = ({ href, parentTitle, className }: CustomBackToParentProps) => {
  const label = `Back to ${parentTitle}`;

  return (
    <Tooltip>
      <TooltipTrigger
        render={<Link href={href} aria-label={label} />}
        className={cn(
          'flex items-center justify-center rounded-lg transition-colors active:bg-muted motion-reduce:transition-none',
          ICON_BUTTON_CLASSES,
          className,
        )}
      >
        <ChevronLeft aria-hidden="true" className="size-6 shrink-0" />
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
};

export default CustomBackToParent;
