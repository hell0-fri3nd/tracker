'use client';

import { usePathname } from 'next/navigation';

import { isNavItemActive } from '@/lib/page-trail';

import CustomNavLinkItem, { type CustomNavLinkItemProps } from './custom-nav-link-item';

type CustomNavLinkActiveProps = Omit<CustomNavLinkItemProps, 'current'>;

const CustomNavLinkActive = (props: CustomNavLinkActiveProps) => {
  const pathname = usePathname();
  const isActive = isNavItemActive(props.href, pathname);
  const sectionState = isActive ? 'true' : undefined;

  return <CustomNavLinkItem {...props} current={pathname === props.href ? 'page' : sectionState} />;
};

export default CustomNavLinkActive;
