'use client';

import type { ReactNode } from 'react';

import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

import CustomMoneyFill from './custom-money-fill';

type CustomItemRowProps = {
  name: string;
  amountText: string;
  isOver?: boolean;
  isDone?: boolean;
  percent?: number | null;
  badge?: string;
  leading?: ReactNode;
  detail?: string;
  action?: ReactNode;
  openLabel: string;
  onOpen: () => void;
};

const CustomItemRow = ({
  name,
  amountText,
  isOver = false,
  isDone = false,
  percent = null,
  badge,
  leading,
  detail,
  action,
  openLabel,
  onOpen,
}: CustomItemRowProps) => (
  <li className="flex min-h-14 items-center gap-2 border-b pr-2 last:border-b-0">
    <button
      type="button"
      aria-label={openLabel}
      className="flex min-h-14 min-w-0 flex-1 cursor-pointer touch-manipulation items-center gap-3 py-2 pl-4 text-left transition-colors hover:bg-muted/50 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none"
      onClick={onOpen}
    >
      {leading}
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-base">
          <span className="flex min-w-0 items-baseline gap-2">
            <span
              title={name}
              className="min-w-0 font-medium wrap-anywhere lg:truncate lg:wrap-normal"
            >
              {name}
            </span>
            {badge ? (
              <span className="shrink-0 rounded-md bg-muted px-1.5 text-sm text-muted-foreground">
                {badge}
              </span>
            ) : null}
          </span>
          <span
            className={cn(
              'flex max-w-full items-center gap-1.5 tabular-nums',
              isOver && 'font-medium text-warning',
            )}
          >
            {isDone ? <Check aria-hidden="true" className="size-4" /> : null}
            {amountText}
          </span>
        </span>
        {percent === null ? null : <CustomMoneyFill percent={percent} isOver={isOver} />}
        {detail ? <span className="text-sm text-muted-foreground wrap-anywhere">{detail}</span> : null}
      </span>
    </button>
    {action ? (
      <div role="group" aria-label={name} className="flex shrink-0 items-center">
        {action}
      </div>
    ) : null}
  </li>
);

export default CustomItemRow;
