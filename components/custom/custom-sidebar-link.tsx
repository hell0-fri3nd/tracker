'use client';

import type { ReactNode } from 'react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import CustomNavLink from './custom-nav-link';

type CustomSidebarLinkProps = {
  href: string;
  label: string;
  icon: ReactNode;
  isCollapsed: boolean;
  className?: string;
};

const CustomSidebarLink = ({ href, label, icon, isCollapsed, className }: CustomSidebarLinkProps) => (
  <Tooltip disabled={!isCollapsed}>
    <TooltipTrigger
      render={
        <CustomNavLink
          href={href}
          label={label}
          icon={icon}
          variant="sidebar"
          className={className}
        />
      }
    />
    <TooltipContent side="right">{label}</TooltipContent>
  </Tooltip>
);

export default CustomSidebarLink;
