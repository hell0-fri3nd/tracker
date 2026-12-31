'use client';

import type { MouseEvent } from 'react';

import { ChevronRight } from 'lucide-react';

import { formatDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';
import { cn } from '@/lib/utils';

import { getPayslipTitle } from '../lib/income-name';
import { toSplitParts } from '../lib/split-parts';
import type { Payday } from '../schemas';
import CustomSplitStrip from './custom-split-strip';

type CustomLedgerRowProps = {
  payday: Payday;
  budgets: { id: string }[];
  isPicked: boolean;
  onPick: (id: string, event: MouseEvent<HTMLButtonElement>) => void;
};

const CustomLedgerRow = ({ payday, budgets, isPicked, onPick }: CustomLedgerRowProps) => {
  const { parts, rest } = toSplitParts(payday, budgets);
  const name = payday.day === null ? payday.name : 'Salary';

  return (
    <li>
      <button
        type="button"
        aria-current={isPicked ? 'true' : undefined}
        aria-label={`${getPayslipTitle(payday)}, ${formatPeso(payday.takeHome)}${payday.isUpcoming ? ', upcoming' : ''}`}
        className={cn(
          'grid min-h-14 w-full cursor-pointer grid-cols-[3.75rem_minmax(0,1fr)_auto_1.25rem] items-center gap-x-3 rounded-xl px-3 py-2.5 text-left text-base transition-colors hover:bg-muted/60 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none',
          isPicked && 'bg-muted',
        )}
        onClick={(event) => onPick(payday.id, event)}
      >
        <span className={cn('font-medium tabular-nums', payday.isUpcoming && 'text-muted-foreground')}>
          {formatDay(payday.receivedOn)}
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <span className="flex min-w-0 items-baseline gap-2">
            <span title={name} className={cn('truncate', payday.isUpcoming && 'text-muted-foreground')}>
              {name}
            </span>
            {payday.isUpcoming ? (
              <span className="shrink-0 text-sm text-muted-foreground">Upcoming</span>
            ) : null}
          </span>
          {payday.isUpcoming ? null : (
            <span className="flex min-w-0 items-center gap-3">
              <span className="truncate text-sm text-muted-foreground">into {payday.walletName}</span>
              <CustomSplitStrip parts={parts} rest={rest} className="hidden w-16 shrink-0 @sm:block" />
            </span>
          )}
        </span>
        <span
          className={cn(
            'text-right tabular-nums',
            payday.isUpcoming ? 'text-muted-foreground' : 'font-medium',
          )}
        >
          {formatPeso(payday.takeHome)}
        </span>
        <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" />
      </button>
    </li>
  );
};

export default CustomLedgerRow;
