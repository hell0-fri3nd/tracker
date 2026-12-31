import type { ReactNode } from 'react';

type CustomLeadProps = {
  value: string;
  words?: string;
  children?: ReactNode;
  isWarning?: boolean;
  isLive?: boolean;
};

const CustomLead = ({
  value,
  words,
  children,
  isWarning = false,
  isLive = false,
}: CustomLeadProps) => (
  <div aria-live={isLive ? 'polite' : undefined} className="flex min-w-0 flex-col gap-1">
    <p className="flex min-w-0 flex-wrap items-baseline gap-x-3">
      <span className={isWarning ? 'min-w-0 wrap-anywhere text-warning' : 'min-w-0 wrap-anywhere'}>
        <span className="text-display font-semibold tracking-tight tabular-nums">{value}</span>
      </span>{' '}
      {words ? <span className="min-w-0 text-lg font-medium wrap-anywhere">{words}</span> : null}
    </p>
    {children ? <div className="min-w-0 text-base wrap-anywhere">{children}</div> : null}
  </div>
);

export default CustomLead;
