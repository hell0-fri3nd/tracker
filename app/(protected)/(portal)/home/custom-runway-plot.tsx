'use client';

import { type KeyboardEvent, type PointerEvent, useState } from 'react';

import CustomChartTooltip from '@/components/custom/custom-chart-tooltip';
import { formatDay } from '@/lib/dates';
import { compareMoney, formatPeso } from '@/lib/money';
import { cn } from '@/lib/utils';

import type { SahodBalance } from './sahod-balance';

export type RunwayScale = {
  toX: (day: number) => number;
  toY: (amount: number) => number;
};

type CustomRunwayPlotProps = {
  balance: SahodBalance;
  scale: RunwayScale;
  totalDays: number;
};

const PLOT_SIZE = 100;

const STEP_BY_KEY = new Map([
  ['ArrowLeft', -1],
  ['ArrowDown', -1],
  ['ArrowRight', 1],
  ['ArrowUp', 1],
]);

const CustomRunwayPlot = ({ balance, scale, totalDays }: CustomRunwayPlotProps) => {
  const { opening, days } = balance;
  const { toX, toY } = scale;
  const [picked, setPicked] = useState<number | null>(null);
  const last = days.length - 1;
  const shown = Math.min(picked ?? last, last);
  const shownDay = days[shown];
  const firstDay = days[0];
  const path = days.map(({ left }, day) => `H${toX(day + 1)}V${toY(Number(left))}`).join('');

  if (!shownDay || !firstDay) return null;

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

  const pickedX = toX(shown + 1);

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={`Salary left at the end of each day, from ${formatPeso(opening)} on ${formatDay(firstDay.date)}`}
      aria-valuemin={1}
      aria-valuemax={days.length}
      aria-valuenow={shown + 1}
      aria-valuetext={`${formatDay(shownDay.date)}, ${formatPeso(shownDay.left)} left`}
      className="absolute inset-0 cursor-pointer touch-pan-y rounded-sm"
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
          className="fill-none stroke-input max-md:stroke-surface-dark-raised"
        />
        <path
          d={`M0 ${toY(0)}V${toY(Number(opening))}${path}V${toY(0)}Z`}
          className="fill-brand-bright opacity-30"
        />
        <path
          d={`M0 ${toY(Number(opening))}${path}`}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="fill-none stroke-brand max-md:stroke-brand-bright"
        />
      </svg>
      {picked === null ? null : (
        <>
          <span
            aria-hidden="true"
            style={{ left: `${pickedX}%` }}
            className="absolute inset-y-0 w-px bg-input"
          />
          <span
            aria-hidden="true"
            style={{ left: `${pickedX}%`, top: `${toY(Number(shownDay.left))}%` }}
            className="absolute size-3 -translate-1/2 rounded-full bg-brand ring-2 ring-background"
          />
          <div
            aria-hidden="true"
            style={{ left: `${pickedX}%` }}
            className={cn(
              'pointer-events-none absolute top-0 z-10 w-max',
              pickedX > PLOT_SIZE / 2 ? '-translate-x-full pr-3' : 'pl-3',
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
        </>
      )}
    </div>
  );
};

export default CustomRunwayPlot;
