'use client';

import { usePathname } from 'next/navigation';

import { Bot } from 'lucide-react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { useAssistantPanelStore } from '@/stores/assistant-panel-store';

import {
  ASSISTANT_PANEL_ID,
  ASSISTANT_TOGGLE_ID,
  saveAssistantPanelState,
} from './assistant-panel-state';
import { ICON_BUTTON_CLASSES } from './icon-button-classes';

type CustomAssistantToggleProps = {
  isInitiallyOpen?: boolean;
};

const CustomAssistantToggle = ({ isInitiallyOpen = true }: CustomAssistantToggleProps) => {
  const isOpen = useAssistantPanelStore((state) => state.isOpen) ?? isInitiallyOpen;
  const setOpen = useAssistantPanelStore((state) => state.setOpen);
  const label = isOpen ? 'Hide K.A.L.L.E.N' : 'Show K.A.L.L.E.N';

  if (usePathname() === ROUTES.chat) return null;

  const handleToggle = () => {
    setOpen(!isOpen);
    saveAssistantPanelState(!isOpen);
  };

  return (
    <Tooltip>
      <TooltipTrigger
        id={ASSISTANT_TOGGLE_ID}
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={ASSISTANT_PANEL_ID}
        onClick={handleToggle}
        className={cn(
          'flex cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground motion-reduce:transition-none',
          ICON_BUTTON_CLASSES,
        )}
      >
        <Bot aria-hidden="true" className="size-6 shrink-0" />
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
};

export default CustomAssistantToggle;
