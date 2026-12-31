'use client';

import { type ReactNode, useState } from 'react';

import { X } from 'lucide-react';

import { ICON_BUTTON_CLASSES } from '@/components/custom/icon-button-classes';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import { saveCarryOverDismissed } from './carry-over-state';

type CustomCarryOverDismissProps = {
  incomeId: string;
  canDismiss: boolean;
  children: ReactNode;
};

const CustomCarryOverDismiss = ({ incomeId, canDismiss, children }: CustomCarryOverDismissProps) => {
  const [isHidden, setIsHidden] = useState(false);

  if (isHidden) return null;

  const handleDismiss = () => {
    saveCarryOverDismissed(incomeId);
    setIsHidden(true);
  };

  return (
    <section
      aria-label="Last pay period"
      className="flex items-start gap-2 rounded-2xl bg-card py-1 pr-1 pl-4"
    >
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      {canDismiss ? (
        <Tooltip>
          <TooltipTrigger
            aria-label="Dismiss last pay period"
            onClick={handleDismiss}
            className={cn(
              'flex cursor-pointer items-center justify-center rounded-lg transition-colors motion-reduce:transition-none',
              ICON_BUTTON_CLASSES,
            )}
          >
            <X aria-hidden="true" className="size-6" />
          </TooltipTrigger>
          <TooltipContent>Dismiss</TooltipContent>
        </Tooltip>
      ) : null}
    </section>
  );
};

export default CustomCarryOverDismiss;
