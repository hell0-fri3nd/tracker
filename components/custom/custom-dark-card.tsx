import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type CustomDarkCardProps = {
  label?: string;
  value?: string;
  children?: ReactNode;
  className?: string;
};

const CustomDarkCard = ({ label, value, children, className }: CustomDarkCardProps) => (
  <div
    className={cn(
      'flex min-w-0 flex-col gap-2 rounded-2xl bg-surface-dark p-5 text-surface-dark-foreground',
      className,
    )}
  >
    {label ? <p className="text-base text-surface-dark-muted">{label}</p> : null}
    {value ? <p className="text-total font-medium tabular-nums wrap-anywhere">{value}</p> : null}
    {children ? (
      <div className="min-w-0 text-base text-surface-dark-muted">{children}</div>
    ) : null}
  </div>
);

export default CustomDarkCard;
