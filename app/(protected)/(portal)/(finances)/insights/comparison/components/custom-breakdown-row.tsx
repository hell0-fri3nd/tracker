import { Check, ChevronRight } from 'lucide-react';

import { compareMoney, formatPeso, percentOf } from '@/lib/money';
import { cn } from '@/lib/utils';

import { getChangeText } from '../lib/describe-spending';
import type { SpendingRow } from '../schemas';

type CustomBreakdownRowProps = {
  row: SpendingRow;
  highest: string;
  hasPrevious: boolean;
  isPicked: boolean;
  onPick: (id: string | undefined) => void;
};

const CustomBreakdownRow = ({
  row,
  highest,
  hasPrevious,
  isPicked,
  onPick,
}: CustomBreakdownRowProps) => {
  const changeText = hasPrevious ? getChangeText(row) : null;

  return (
    <li>
      <button
        type="button"
        aria-pressed={isPicked}
        onClick={() => onPick(isPicked ? undefined : row.id)}
        className={cn(
          'flex min-h-13 w-full cursor-pointer items-center gap-3 px-4 py-1.5 text-left text-base transition-colors hover:bg-muted/50 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none',
          isPicked && 'bg-muted/50',
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-baseline justify-between gap-3">
            <span className={cn('min-w-0 wrap-anywhere', isPicked && 'font-semibold')}>
              {row.name}
            </span>
            <span className="flex shrink-0 items-baseline gap-2 tabular-nums">
              {changeText ? (
                <span
                  className={cn(
                    'text-sm',
                    changeText.isMore ? 'text-warning' : 'text-muted-foreground',
                  )}
                >
                  {changeText.text}
                </span>
              ) : null}
              <span className="font-medium">{formatPeso(row.amount)}</span>
            </span>
          </span>
          <span aria-hidden="true" className="relative flex h-3 w-full items-center">
            {compareMoney(row.amount, '0') > 0 ? (
              <span
                style={{ width: `${percentOf(row.amount, highest)}%` }}
                className="h-2.5 min-w-1 rounded-full bg-brand"
              />
            ) : null}
            {hasPrevious && compareMoney(row.previous, '0') > 0 ? (
              <span
                style={{ left: `${percentOf(row.previous, highest)}%` }}
                className="absolute inset-y-0 w-0.5 -translate-x-full bg-foreground"
              />
            ) : null}
          </span>
        </span>
        {isPicked ? (
          <Check aria-hidden="true" className="size-5 shrink-0" />
        ) : (
          <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
        )}
      </button>
    </li>
  );
};

export default CustomBreakdownRow;
