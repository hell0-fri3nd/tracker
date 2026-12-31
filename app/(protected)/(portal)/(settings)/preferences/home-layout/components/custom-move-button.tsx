import type { ReactNode } from 'react';

import { ICON_BUTTON_CLASSES } from '@/components/custom/icon-button-classes';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

type CustomMoveButtonProps = {
  label: string;
  isDisabled: boolean;
  onClick: () => void;
  children: ReactNode;
};

const CustomMoveButton = ({ label, isDisabled, onClick, children }: CustomMoveButtonProps) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Button
          type="button"
          variant="ghost"
          aria-label={label}
          disabled={isDisabled}
          className={ICON_BUTTON_CLASSES}
          onClick={onClick}
        />
      }
    >
      {children}
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

export default CustomMoveButton;
