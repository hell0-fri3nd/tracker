'use client';

import type { KeyboardEvent, ReactNode } from 'react';
import { usePathname } from 'next/navigation';

import { X } from 'lucide-react';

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

type CustomAssistantPanelProps = {
  isInitiallyOpen?: boolean;
  children: ReactNode;
};

const CustomAssistantPanel = ({ isInitiallyOpen = true, children }: CustomAssistantPanelProps) => {
  const isOpen = useAssistantPanelStore((state) => state.isOpen) ?? isInitiallyOpen;
  const setOpen = useAssistantPanelStore((state) => state.setOpen);

  if (usePathname() === ROUTES.chat) return null;

  const handleClose = () => {
    setOpen(false);
    saveAssistantPanelState(false);
    document.getElementById(ASSISTANT_TOGGLE_ID)?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape') return;
    if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) return;
    handleClose();
  };

  return (
    <aside
      id={ASSISTANT_PANEL_ID}
      aria-label="K.A.L.L.E.N"
      inert={!isOpen}
      data-assistant-open={isOpen ? '' : undefined}
      onKeyDown={handleKeyDown}
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 overflow-hidden border-l bg-background transition-[width,border-color] duration-200 motion-reduce:transition-none lg:block',
        isOpen ? 'w-90 ease-out' : 'w-0 border-transparent ease-in',
      )}
    >
      <div className="flex h-full w-90 flex-col">
        <div className="flex h-header shrink-0 items-center gap-3 border-b pr-2 pl-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">K.A.L.L.E.N</h2>
            <p className="truncate text-sm text-muted-foreground">
              Optional, and its answers can be wrong
            </p>
          </div>
          <Tooltip>
            <TooltipTrigger
              aria-label="Hide K.A.L.L.E.N"
              onClick={handleClose}
              className={cn(
                'flex cursor-pointer items-center justify-center rounded-lg transition-colors motion-reduce:transition-none',
                ICON_BUTTON_CLASSES,
              )}
            >
              <X aria-hidden="true" className="size-6" />
            </TooltipTrigger>
            <TooltipContent side="bottom">Hide K.A.L.L.E.N</TooltipContent>
          </Tooltip>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-2">{children}</div>
      </div>
    </aside>
  );
};

export default CustomAssistantPanel;
