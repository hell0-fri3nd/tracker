import { Suspense } from 'react';

import CustomNavLinkActive from './custom-nav-link-active';
import CustomNavLinkItem, { type CustomNavLinkItemProps } from './custom-nav-link-item';

type CustomNavLinkProps = Omit<CustomNavLinkItemProps, 'current'>;

const CustomNavLink = (props: CustomNavLinkProps) => (
  <Suspense fallback={<CustomNavLinkItem {...props} />}>
    <CustomNavLinkActive {...props} />
  </Suspense>
);

export default CustomNavLink;
