import type { ReactNode } from 'react';
import Link from 'next/link';

import { cn } from '@/lib/utils';

import CustomProgressBar from './custom-progress-bar';

type CustomUsageRowProps = {
  name: string;
  detail?: string;
  trailing: ReactNode;
  value?: number;
  note?: ReactNode;
  isWarning?: boolean;
  href?: string;
  action?: ReactNode;
};

const CustomUsageRow = ({
  name,
  detail,
  trailing,
  value,
  note,
  isWarning = false,
  href,
  action,
}: CustomUsageRowProps) => (
  <li className="relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b py-4">
    <div
      className={cn(
        'col-span-2 flex min-w-0 flex-col gap-2',
        action && 'sm:col-span-1',
        action && value === undefined && !note && 'col-span-1',
      )}
    >
      <div className="flex items-baseline justify-between gap-4">
        <p className="min-w-0 text-base font-medium wrap-anywhere">
          {href ? (
            <Link href={href} className="after:absolute after:inset-0 hover:underline">
              {name}
            </Link>
          ) : (
            name
          )}
          {detail ? (
            <span className="ml-3 text-sm font-normal text-muted-foreground tabular-nums">
              {detail}
            </span>
          ) : null}
        </p>
        <div
          className={cn(
            'shrink-0 text-right text-base tabular-nums',
            isWarning && 'font-medium text-warning',
          )}
        >
          {trailing}
        </div>
      </div>
      {value === undefined ? null : (
        <CustomProgressBar value={value} label={name} tone={isWarning ? 'warning' : 'brand'} />
      )}
    </div>
    {note ? (
      <p className="col-start-1 text-sm text-muted-foreground wrap-anywhere">{note}</p>
    ) : null}
    {action ? (
      <div
        className={cn(
          'relative z-10 col-start-2 flex shrink-0 items-center gap-2 sm:row-start-1',
          note && 'sm:row-span-2',
        )}
      >
        {action}
      </div>
    ) : null}
  </li>
);

export default CustomUsageRow;
