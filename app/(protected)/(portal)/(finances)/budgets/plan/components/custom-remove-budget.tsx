'use client';

import { useState } from 'react';

import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import CustomConfirmDialog from '@/components/custom/custom-confirm-dialog';
import { ICON_BUTTON_CLASSES } from '@/components/custom/icon-button-classes';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Action } from '@/lib/action-result';
import { useRunAction } from '@/lib/use-run-action';

type CustomRemoveBudgetProps = {
  id: string;
  name: string;
  action: Action;
};

const CustomRemoveBudget = ({ id, name, action }: CustomRemoveBudgetProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isPending, run } = useRunAction();
  const label = `Remove ${name}`;

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              aria-label={label}
              disabled={isPending}
              className={ICON_BUTTON_CLASSES}
              onClick={() => setIsOpen(true)}
            />
          }
        >
          <Trash2 aria-hidden="true" className="size-6" />
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
      <CustomConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={`${label}?`}
        description="Its share of your take-home pay becomes unassigned."
        confirmLabel="Remove budget"
        onConfirm={() => run(action, { id }, () => toast.info(`${name} removed`))}
      />
    </>
  );
};

export default CustomRemoveBudget;
