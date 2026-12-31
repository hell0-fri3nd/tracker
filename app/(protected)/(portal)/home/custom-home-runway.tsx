'use client';

import { formatDay } from '@/lib/dates';

import CustomRunwayPlot from './custom-runway-plot';
import type { SahodBalance } from './sahod-balance';

type CustomHomeRunwayProps = {
  balance: SahodBalance;
  totalDays: number;
  nextPayday: string;
  value: string;
  words: string;
  isOver: boolean;
};

const PLOT_SIZE = 100;

const CustomHomeRunway = ({
  balance,
  totalDays,
  nextPayday,
  value,
  words,
  isOver,
}: CustomHomeRunwayProps) => {
  const { opening, days } = balance;
  const amounts = [opening, ...days.map(({ left }) => left)].map(Number);
  const top = Math.max(1, ...amounts);
  const bottom = Math.min(0, ...amounts);
  const scale = {
    toX: (day: number): number => (day * PLOT_SIZE) / totalDays,
    toY: (amount: number): number => ((top - amount) * PLOT_SIZE) / (top - bottom),
  };
  const today = days.at(-1);
  const todayX = scale.toX(days.length);
  const todayY = scale.toY(Number(today?.left ?? '0'));
  const isFlagOnRight = todayX > PLOT_SIZE * 0.66;
  const start = days[0]?.date ?? nextPayday;

  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-2xl max-md:bg-surface-dark max-md:p-4 max-md:text-surface-dark-foreground">
      <div className="relative h-44 md:h-48">
        <div
          style={{ left: `${todayX}%`, transform: `translateX(-${todayX}%)` }}
          className={isFlagOnRight ? 'absolute top-0 w-max max-w-full text-right' : 'absolute top-0 w-max max-w-full'}
        >
          <p className={isOver ? 'text-warning max-md:text-warning-bright' : undefined}>
            <span className="text-total font-semibold tracking-tight tabular-nums wrap-anywhere md:text-display">
              {value}
            </span>
          </p>
          <p className="text-base font-medium text-muted-foreground max-md:text-surface-dark-muted">
            {words}
          </p>
        </div>
        <div className="absolute inset-x-0 top-20 bottom-6 md:top-22">
          <span
            aria-hidden="true"
            style={{ left: `${todayX}%`, height: `calc(${todayY}% + 0.5rem)` }}
            className="absolute -top-2 w-px -translate-x-1/2 bg-foreground max-md:bg-surface-dark-foreground"
          />
          <span
            aria-hidden="true"
            className="absolute inset-y-0 right-0 border-r-2 border-dashed border-input max-md:border-surface-dark-muted"
          />
          <span
            aria-hidden="true"
            style={{ left: `${todayX}%`, top: `${todayY}%` }}
            className="absolute size-3.5 -translate-1/2 rounded-full bg-brand ring-2 ring-background max-md:bg-brand-bright max-md:ring-surface-dark"
          />
          <CustomRunwayPlot balance={balance} scale={scale} totalDays={totalDays} />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 flex h-5 items-end justify-between gap-4 text-xs text-muted-foreground tabular-nums max-md:text-surface-dark-muted"
        >
          <span>{formatDay(start)}</span>
          <span className="font-semibold text-foreground max-md:text-surface-dark-foreground">
            {formatDay(nextPayday)}, payday
          </span>
        </div>
      </div>
    </div>
  );
};

export default CustomHomeRunway;
