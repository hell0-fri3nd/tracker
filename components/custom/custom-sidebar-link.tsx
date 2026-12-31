'use client';

import type { ReactNode } from 'react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import CustomNavLink from './custom-nav-link';

type CustomSidebarLinkProps = {
  href: string;
  label: string;
  icon: ReactNode;
  isCollapsed: boolean;
};

const CustomSidebarLink = ({ href, label, icon, isCollapsed }: CustomSidebarLinkProps) => (
  <Tooltip disabled={!isCollapsed}>
    <TooltipTrigger
      render={<CustomNavLink href={href} label={label} icon={icon} variant="sidebar" />}
    />
    <TooltipContent side="right">{label}</TooltipContent>
  </Tooltip>
);

export default CustomSidebarLink;
