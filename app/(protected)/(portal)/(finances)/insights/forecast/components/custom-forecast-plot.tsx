import { formatDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';

import type { ReadyForecast } from '../schemas';

type CustomForecastPlotProps = {
  forecast: ReadyForecast;
};

const PLOT_SIZE = 100;
const HEADROOM = 1.12;

const toPath = (points: { x: number; y: number }[]): string =>
  points.map(({ x, y }, position) => `${position === 0 ? 'M' : 'L'}${x} ${y}`).join('');

const CustomForecastPlot = ({ forecast }: CustomForecastPlotProps) => {
  const { points, budget, expected, start, end, today } = forecast;
  const lastX = Math.max(1, points.length - 1);
  const top =
    Math.max(1, Number(budget), ...points.map(({ actual, projected }) => actual ?? projected ?? 0)) *
    HEADROOM;
  const toX = (x: number): number => (x * PLOT_SIZE) / lastX;
  const toY = (amount: number): number => PLOT_SIZE - (amount * PLOT_SIZE) / top;
  const actual = points.flatMap(({ x, actual: value }) =>
    value === null ? [] : [{ x: toX(x), y: toY(value) }],
  );
  const projected = points.flatMap(({ x, projected: value }) =>
    value === null ? [] : [{ x: toX(x), y: toY(value) }],
  );
  const todayPoint = actual.at(-1);
  const budgetY = toY(Number(budget));
  const summary = `Spending from ${formatDay(start)}. Expected ${formatPeso(expected)} by ${formatDay(end)}, against a budget of ${formatPeso(budget)}.`;

  return (
    <div className="flex h-44 min-w-0 flex-col gap-1 md:h-64 lg:h-auto lg:min-h-0 lg:flex-1">
      <div role="img" aria-label={summary} className="relative min-h-0 flex-1">
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${PLOT_SIZE} ${PLOT_SIZE}`}
          preserveAspectRatio="none"
          className="size-full overflow-visible"
        >
          <path
            d={`M0 ${PLOT_SIZE}H${PLOT_SIZE}`}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-input"
          />
          <path
            d={`M0 ${budgetY}H${PLOT_SIZE}`}
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-foreground"
          />
          {actual.length > 1 ? (
            <path
              d={`${toPath(actual)}V${PLOT_SIZE}H0Z`}
              className="fill-brand-bright opacity-30"
            />
          ) : null}
          <path
            d={toPath(actual)}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-brand"
          />
          <path
            d={toPath(projected)}
            strokeWidth={3}
            strokeDasharray="2 6"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-brand"
          />
        </svg>
        <span
          aria-hidden="true"
          style={{ top: `${budgetY}%` }}
          className="absolute right-0 -translate-y-full pb-1 text-sm font-medium"
        >
          Budget
        </span>
        {todayPoint ? (
          <span
            aria-hidden="true"
            style={{ left: `${todayPoint.x}%`, top: `${todayPoint.y}%` }}
            className="absolute size-3 -translate-1/2 rounded-full bg-brand ring-2 ring-background"
          />
        ) : null}
      </div>
      <div
        aria-hidden="true"
        className="relative flex h-4 justify-between text-xs text-muted-foreground tabular-nums"
      >
        <span>{formatDay(start)}</span>
        {todayPoint && todayPoint.x > 15 && todayPoint.x < 85 ? (
          <span
            style={{ left: `${todayPoint.x}%` }}
            className="absolute -translate-x-1/2 font-semibold text-foreground"
          >
            Today
          </span>
        ) : null}
        <span>{today === end ? 'Today' : formatDay(end)}</span>
      </div>
    </div>
  );
};

export default CustomForecastPlot;
