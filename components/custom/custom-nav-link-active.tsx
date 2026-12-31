'use client';

import { usePathname } from 'next/navigation';

import { getNavCurrent } from '@/lib/page-trail';

import CustomNavLinkItem, { type CustomNavLinkItemProps } from './custom-nav-link-item';

type CustomNavLinkActiveProps = Omit<CustomNavLinkItemProps, 'current'>;

const CustomNavLinkActive = (props: CustomNavLinkActiveProps) => (
  <CustomNavLinkItem {...props} current={getNavCurrent(props.href, usePathname(), props.variant)} />
);

export default CustomNavLinkActive;
