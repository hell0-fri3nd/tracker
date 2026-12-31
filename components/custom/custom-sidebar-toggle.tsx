'use client';

import { PanelLeft } from 'lucide-react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/stores/sidebar-store';

import { ICON_BUTTON_CLASSES } from './icon-button-classes';
import { saveSidebarState } from './sidebar-state';

type CustomSidebarToggleProps = {
  isInitiallyCollapsed?: boolean;
};

const CustomSidebarToggle = ({ isInitiallyCollapsed = false }: CustomSidebarToggleProps) => {
  const isCollapsed = useSidebarStore((state) => state.isCollapsed) ?? isInitiallyCollapsed;
  const setCollapsed = useSidebarStore((state) => state.setCollapsed);
  const label = isCollapsed ? 'Expand sidebar' : 'Collapse sidebar';

  const handleToggle = () => {
    setCollapsed(!isCollapsed);
    saveSidebarState(!isCollapsed);
  };

  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label}
        aria-expanded={!isCollapsed}
        onClick={handleToggle}
        className={cn(
          'flex cursor-pointer items-center justify-center rounded-lg transition-colors motion-reduce:transition-none',
          ICON_BUTTON_CLASSES,
        )}
      >
        <PanelLeft aria-hidden="true" className="size-6 shrink-0" />
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
};

export default CustomSidebarToggle;
