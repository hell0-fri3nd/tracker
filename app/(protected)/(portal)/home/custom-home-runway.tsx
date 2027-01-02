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
  const start = days[0]?.date ?? nextPayday;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="relative h-44 md:h-48">
        <div className="absolute top-0 left-0 max-w-full">
          <p className={isOver ? 'text-warning' : undefined}>
            <span className="text-total font-semibold tracking-tight tabular-nums wrap-anywhere md:text-display">
              {value}
            </span>
          </p>
          <p className="text-base font-medium text-muted-foreground">{words}</p>
        </div>
        <div className="absolute inset-x-0 top-20 bottom-6 md:top-22">
          <span
            aria-hidden="true"
            className="absolute inset-y-0 right-0 border-r-2 border-dashed border-input"
          />
          <span
            aria-hidden="true"
            style={{ left: `${todayX}%`, top: `${todayY}%` }}
            className="absolute size-3.5 -translate-1/2 rounded-full bg-brand ring-2 ring-background"
          />
          <CustomRunwayPlot balance={balance} scale={scale} totalDays={totalDays} />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 flex h-5 items-end justify-between gap-4 text-xs text-muted-foreground tabular-nums"
        >
          <span>{formatDay(start)}</span>
          <span className="font-semibold text-foreground">
            {formatDay(nextPayday)}, payday
          </span>
        </div>
      </div>
    </div>
  );
};

export default CustomHomeRunway;
