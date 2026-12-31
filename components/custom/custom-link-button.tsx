import type { ReactNode } from 'react';
import Link from 'next/link';

import { getLinkButtonClasses, type LinkButtonVariant } from './link-button-classes';

type CustomLinkButtonProps = {
  href: string;
  children: ReactNode;
  variant?: LinkButtonVariant;
  className?: string;
};

const CustomLinkButton = ({
  href,
  children,
  variant = 'default',
  className,
}: CustomLinkButtonProps) => (
  <Link href={href} className={getLinkButtonClasses(variant, className)}>
    {children}
  </Link>
);

export default CustomLinkButton;
