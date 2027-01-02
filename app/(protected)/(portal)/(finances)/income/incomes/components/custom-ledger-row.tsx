'use client';

import type { MouseEvent } from 'react';

import { ChevronRight, Clock } from 'lucide-react';

import CustomIcon from '@/components/custom/custom-icon';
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
  const name = payday.isDefault ? 'Salary' : payday.name;

  return (
    <li>
      <button
        type="button"
        aria-current={isPicked ? 'true' : undefined}
        aria-label={`${getPayslipTitle(payday)}, ${formatPeso(payday.takeHome)}${payday.isUpcoming ? ', upcoming' : `, into ${payday.walletName}`}`}
        className={cn(
          'grid min-h-16 w-full cursor-pointer grid-cols-[1.5rem_minmax(0,1fr)_auto_1.25rem] items-center gap-x-3 rounded-xl px-3 py-2.5 text-left text-base transition-colors hover:bg-muted/60 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none',
          isPicked && 'bg-muted',
        )}
        onClick={(event) => onPick(payday.id, event)}
      >
        {/* The row a bank app uses: the mark, the name with its date under it,
            the amount on the right. The name gets the width, so it rarely wraps,
            and when it does it wraps whole, never cut with "…". The bank logo says
            where it went; a clock says it is still to come. */}
        {payday.isUpcoming ? (
          <Clock aria-hidden="true" className="size-6 text-muted-foreground" />
        ) : (
          <span title={payday.walletName} className="flex">
            <CustomIcon name={payday.walletIcon} size={24} />
          </span>
        )}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span
            className={cn(
              'leading-snug wrap-break-word',
              payday.isUpcoming ? 'text-muted-foreground' : 'font-medium',
            )}
          >
            {name}
          </span>
          <span className="flex items-center gap-3 text-sm text-muted-foreground tabular-nums">
            {formatDay(payday.receivedOn)}
            {payday.isUpcoming ? null : (
              <CustomSplitStrip parts={parts} rest={rest} className="hidden w-16 @sm:block" />
            )}
          </span>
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
