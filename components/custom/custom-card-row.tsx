import type { ReactNode } from 'react';

import { ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';

type CustomCardRowProps = {
  label: string;
  icon: ReactNode;
  name: string;
  detail?: ReactNode;
  share?: number;
  trailing?: ReactNode;
  onClick: () => void;
};

const CustomCardRow = ({
  label,
  icon,
  name,
  detail,
  share,
  trailing,
  onClick,
}: CustomCardRowProps) => (
  <button
    type="button"
    aria-label={label}
    aria-haspopup="dialog"
    onClick={onClick}
    className="group/card flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 py-1.5 text-left text-base transition-colors hover:bg-muted/50 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none"
  >
    <span className="flex size-6 shrink-0 items-center justify-center">{icon}</span>
    <span
      className={cn(
        'flex min-w-0 flex-wrap items-center gap-x-3',
        share === undefined ? 'flex-1' : 'w-2/5 shrink-0',
      )}
    >
      <span className="min-w-0 font-medium wrap-anywhere">{name}</span>
      {detail ? (
        <span className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground wrap-anywhere">
          {detail}
        </span>
      ) : null}
    </span>
    {share === undefined ? null : (
      <span aria-hidden="true" className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
        <span
          style={{ width: `${Math.min(100, Math.max(0, share))}%` }}
          className="block h-full rounded-full bg-input"
        />
      </span>
    )}
    {trailing ? (
      <span className="min-w-16 shrink-0 text-right tabular-nums">{trailing}</span>
    ) : null}
    <ChevronRight
      aria-hidden="true"
      className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-hover/card:translate-x-0.5 motion-reduce:transition-none"
    />
  </button>
);

export default CustomCardRow;
