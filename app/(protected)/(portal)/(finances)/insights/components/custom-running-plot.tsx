'use client';

import {
  Area,
  ComposedChart,
  Line,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {
  CHART_AXIS_COLOR,
  CHART_DOT_RADIUS,
  COMPARE_LINE,
  OWN_AREA,
  OWN_LINE,
} from '@/components/custom/chart-styles';
import CustomChartTooltip from '@/components/custom/custom-chart-tooltip';
import { formatPeso } from '@/lib/money';

import type { PlotPoint } from '../schemas';
import CustomPlotLabel from './custom-plot-label';
import CustomPlotTick, { type PlotTickAnchor } from './custom-plot-tick';

const EDGE_DAYS = 5;
const LABEL_DAYS = 9;
const HEADROOM = 1.12;
const ROOM_BELOW = 0.25;

export type CustomRunningPlotProps = {
  title: string;
  points: PlotPoint[];
  totalLabel: string;
  compareLabel: string;
  summaryId?: string;
};

const getAnchor = (x: number, lastX: number, margin = 0): PlotTickAnchor => {
  if (x <= margin) return 'start';
  return x >= lastX - margin ? 'end' : 'middle';
};

const toNumber = (value: string | null): number | null => (value === null ? null : Number(value));

const CustomRunningPlot = ({
  title,
  points,
  totalLabel,
  compareLabel,
  summaryId,
}: CustomRunningPlotProps) => {
  const hasCompare = points.some(({ compare }) => compare !== null);
  const rows = points.map((point) => {
    const total = toNumber(point.total);
    const compare = toNumber(point.compare);
    const floor = hasCompare ? compare : 0;
    return {
      x: point.x,
      total,
      compare,
      gap: total === null || floor === null ? null : [floor, total],
    };
  });
  const lastX = rows.at(-1)?.x ?? 0;
  const today = rows.findLast(({ total }) => total !== null);
  const compareEnd = rows.findLast(({ compare }) => compare !== null);
  const todayX = today?.x ?? 0;
  const highest = Math.max(1, ...rows.flatMap(({ total, compare }) => [total ?? 0, compare ?? 0]));
  const isTotalLower = (today?.total ?? 0) < (today?.compare ?? 0);
  const isCompareNear = (compareEnd?.x ?? 0) - todayX < LABEL_DAYS;
  const hasRoomBelow = (value: number | null | undefined) => (value ?? 0) / highest > ROOM_BELOW;
  const hasTodayTick = todayX >= EDGE_DAYS && lastX - todayX >= EDGE_DAYS;

  return (
    <ResponsiveContainer
      width="100%"
      height="100%"
      initialDimension={{ width: 320, height: 144 }}
    >
      <ComposedChart
        accessibilityLayer
        title={title}
        aria-label={title}
        aria-describedby={summaryId}
        data={rows}
        margin={{ top: 14, right: 6, bottom: 0, left: 2 }}
      >
        <XAxis
          type="number"
          dataKey="x"
          domain={[0, lastX]}
          ticks={hasTodayTick ? [0, todayX, lastX] : [0, lastX]}
          interval={0}
          height={28}
          axisLine={{ stroke: CHART_AXIS_COLOR }}
          tickLine={false}
          tickMargin={6}
          tick={({ x, y, payload }) => (
            <CustomPlotTick
              x={Number(x)}
              y={Number(y)}
              label={
                hasTodayTick && payload.value === todayX
                  ? 'Today'
                  : (points[Number(payload.value)]?.label ?? '')
              }
              isToday={hasTodayTick && payload.value === todayX}
              anchor={getAnchor(Number(payload.value), lastX)}
            />
          )}
        />
        <YAxis hide domain={[0, highest * HEADROOM]} />
        <Tooltip
          isAnimationActive={false}
          cursor={{ stroke: CHART_AXIS_COLOR }}
          content={({ active, label }) => {
            const point = points.find(({ x }) => x === label);
            if (!active || !point || (point.total === null && point.compare === null)) return null;
            return (
              <CustomChartTooltip
                title={`Up to ${point.label}`}
                rows={[
                  ...(point.total === null
                    ? []
                    : [{ label: totalLabel, amount: formatPeso(point.total) }]),
                  ...(point.compare === null
                    ? []
                    : [
                        {
                          label: compareLabel,
                          amount: formatPeso(point.compare),
                          isComparison: true,
                        },
                      ]),
                ]}
              />
            );
          }}
        />
        <Area
          dataKey="gap"
          fill={OWN_AREA.color}
          fillOpacity={OWN_AREA.opacity}
          stroke="none"
          activeDot={false}
          isAnimationActive={false}
        />
        <Line
          dataKey="compare"
          stroke={COMPARE_LINE.color}
          strokeWidth={COMPARE_LINE.width}
          dot={false}
          activeDot={{ r: 4, fill: 'var(--foreground)', stroke: 'var(--background)' }}
          isAnimationActive={false}
        />
        <Line
          dataKey="total"
          stroke={OWN_LINE.color}
          strokeWidth={OWN_LINE.width}
          strokeLinecap="round"
          strokeLinejoin="round"
          dot={false}
          activeDot={{ r: 5, fill: 'var(--brand)', stroke: 'var(--background)' }}
          isAnimationActive={false}
        />
        {compareEnd ? (
          <ReferenceDot
            x={compareEnd.x}
            y={compareEnd.compare ?? 0}
            r={3}
            fill="var(--foreground)"
            stroke="none"
            shape={({ cx = 0, cy = 0 }) => (
              <CustomPlotLabel
                x={cx}
                y={cy}
                text={compareLabel}
                anchor={getAnchor(compareEnd.x, lastX, EDGE_DAYS)}
                isBelow={isCompareNear && !isTotalLower && hasRoomBelow(compareEnd.compare)}
              />
            )}
          />
        ) : null}
        {today ? (
          <ReferenceDot
            x={todayX}
            y={today.total ?? 0}
            r={CHART_DOT_RADIUS}
            shape={({ cx = 0, cy = 0 }) => (
              <g>
                <circle
                  cx={cx}
                  cy={cy}
                  r={CHART_DOT_RADIUS}
                  fill={OWN_LINE.color}
                  stroke="var(--background)"
                  strokeWidth={2}
                />
                <CustomPlotLabel
                  x={cx}
                  y={cy}
                  text={totalLabel}
                  anchor={getAnchor(todayX, lastX, EDGE_DAYS)}
                  isBelow={isTotalLower && hasRoomBelow(today.total)}
                  isMain
                />
              </g>
            )}
          />
        ) : null}
      </ComposedChart>
    </ResponsiveContainer>
  );
};

export default CustomRunningPlot;
