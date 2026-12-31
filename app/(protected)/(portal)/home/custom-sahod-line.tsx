'use client';

import { type KeyboardEvent, type PointerEvent, useState } from 'react';

import { CHART_AXIS_COLOR, OWN_AREA, OWN_LINE } from '@/components/custom/chart-styles';
import CustomChartTooltip from '@/components/custom/custom-chart-tooltip';
import { formatDay } from '@/lib/dates';
import { compareMoney, formatPeso } from '@/lib/money';
import { cn } from '@/lib/utils';

import type { SahodBalance } from './sahod-balance';

type CustomSahodLineProps = {
  balance: SahodBalance;
  totalDays: number;
  nextPayday: string;
};

const PLOT_SIZE = 100;

const STEP_BY_KEY = new Map([
  ['ArrowLeft', -1],
  ['ArrowDown', -1],
  ['ArrowRight', 1],
  ['ArrowUp', 1],
]);

const CustomSahodLine = ({ balance, totalDays, nextPayday }: CustomSahodLineProps) => {
  const { opening, days } = balance;
  const [picked, setPicked] = useState<number | null>(null);
  const last = days.length - 1;
  const shown = Math.min(picked ?? last, last);
  const shownDay = days[shown];
  const amounts = [opening, ...days.map(({ left }) => left)].map(Number);
  const top = Math.max(1, ...amounts);
  const bottom = Math.min(0, ...amounts);
  const toX = (day: number): number => (day * PLOT_SIZE) / totalDays;
  const toY = (amount: number): number => ((top - amount) * PLOT_SIZE) / (top - bottom);
  const path = days
    .map(({ left }, day) => `H${toX(day + 1)}V${toY(Number(left))}`)
    .join('');

  if (!shownDay) return null;

  const pick = (day: number) => setPicked(Math.min(last, Math.max(0, day)));

  const handlePointer = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    pick(Math.floor(((event.clientX - left) * totalDays) / width));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = STEP_BY_KEY.get(event.key);
    if (!step) return;
    event.preventDefault();
    pick(shown + step);
  };

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div
        role="slider"
        tabIndex={0}
        aria-label={`Salary left at the end of each day, from ${formatPeso(opening)} on ${formatDay(days[0].date)}`}
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={shown + 1}
        aria-valuetext={`${formatDay(shownDay.date)}, ${formatPeso(shownDay.left)} left`}
        className="relative h-12 cursor-pointer touch-pan-y rounded-sm @4xl:h-20"
        onPointerDown={handlePointer}
        onPointerMove={handlePointer}
        onPointerLeave={() => setPicked(null)}
        onBlur={() => setPicked(null)}
        onKeyDown={handleKeyDown}
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${PLOT_SIZE} ${PLOT_SIZE}`}
          preserveAspectRatio="none"
          className="size-full overflow-visible"
        >
          <path
            d={`M0 ${toY(0)}H${PLOT_SIZE}`}
            vectorEffect="non-scaling-stroke"
            stroke={CHART_AXIS_COLOR}
            className="fill-none"
          />
          <path
            d={`M0 ${toY(0)}V${toY(Number(opening))}${path}V${toY(0)}Z`}
            fill={OWN_AREA.color}
            fillOpacity={OWN_AREA.opacity}
          />
          <path
            d={`M0 ${toY(Number(opening))}${path}`}
            stroke={OWN_LINE.color}
            strokeWidth={OWN_LINE.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="fill-none"
          />
        </svg>
        {picked === null ? null : (
          <span
            aria-hidden="true"
            style={{ left: `${toX(shown + 1)}%` }}
            className="absolute inset-y-0 w-px bg-input"
          />
        )}
        <span
          aria-hidden="true"
          style={{ left: `${toX(shown + 1)}%`, top: `${toY(Number(shownDay.left))}%` }}
          className="absolute size-3 -translate-1/2 rounded-full bg-brand ring-2 ring-background"
        />
        {picked === null ? null : (
          <div
            aria-hidden="true"
            style={{ left: `${toX(shown + 1)}%` }}
            className={cn(
              'pointer-events-none absolute top-0 z-10 w-max',
              toX(shown + 1) > PLOT_SIZE / 2 ? '-translate-x-full pr-3' : 'pl-3',
            )}
          >
            <CustomChartTooltip
              title={formatDay(shownDay.date)}
              rows={[
                {
                  label: 'Left',
                  amount: formatPeso(shownDay.left),
                  isBelowZero: compareMoney(shownDay.left, '0') < 0,
                },
              ]}
            />
          </div>
        )}
      </div>
      <div
        aria-hidden="true"
        className="flex justify-between gap-4 text-xs text-muted-foreground tabular-nums"
      >
        <span>{formatDay(days[0].date)}</span>
        <span>{formatDay(nextPayday)}</span>
      </div>
    </div>
  );
};

export default CustomSahodLine;
