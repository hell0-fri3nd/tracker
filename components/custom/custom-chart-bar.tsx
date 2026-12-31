import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type ChartBarKind = 'spent' | 'planned' | 'empty';

const KIND_CLASSES = {
  spent: 'w-3/5 max-w-8 rounded-t-md bg-brand',
  planned: 'w-3/5 max-w-8 rounded-t-md border border-b-0 border-dashed border-input',
  empty: 'mb-1 h-0.5 w-3 rounded-full bg-input',
} as const satisfies Record<ChartBarKind, string>;

type CustomChartBarProps = {
  kind: ChartBarKind;
  percent?: number;
  className?: string;
  children?: ReactNode;
};

const CustomChartBar = ({ kind, percent, className, children }: CustomChartBarProps) => (
  <span
    style={kind === 'empty' || percent === undefined ? undefined : { height: `${percent}%` }}
    className={cn(
      'relative block shrink-0',
      KIND_CLASSES[kind],
      percent !== undefined && percent > 0 && 'min-h-1.5',
      className,
    )}
  >
    {children ? (
      <span className="absolute bottom-full left-1/2 -translate-x-1/2 pb-1 text-sm whitespace-nowrap tabular-nums">
        {children}
      </span>
    ) : null}
  </span>
);

export default CustomChartBar;
