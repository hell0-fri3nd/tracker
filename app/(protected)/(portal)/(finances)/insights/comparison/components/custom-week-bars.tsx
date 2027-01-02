import CustomChartBar from '@/components/custom/custom-chart-bar';
import { compareMoney, formatPeso, formatPesoShort, percentOf } from '@/lib/money';
import { cn } from '@/lib/utils';

import type { WeekTotal } from '../schemas';

type CustomWeekBarsProps = {
  title: string;
  weeks: WeekTotal[];
  totalLabel: string;
  compareLabel: string;
};

const findHighest = (weeks: WeekTotal[]): string =>
  weeks
    .flatMap(({ total, compare }) => [total ?? '0.00', compare ?? '0.00'])
    .reduce((top, amount) => (compareMoney(amount, top) > 0 ? amount : top), '0.00');

const describeWeek = (
  { label, total, compare }: WeekTotal,
  totalLabel: string,
  compareLabel: string,
): string => {
  const spent = total === null ? 'not yet' : `${formatPeso(total)} spent`;
  return compare === null ? `${label}: ${spent}` : `${label}: ${spent}, ${compareLabel} ${formatPeso(compare)}`;
};

const CustomWeekBars = ({ title, weeks, totalLabel, compareLabel }: CustomWeekBarsProps) => {
  const highest = findHighest(weeks);
  const hasCompare = weeks.some(({ compare }) => compare !== null);

  return (
    <figure className="@container/weeks flex min-w-0 flex-col gap-3 lg:min-h-0 lg:flex-1">
      <figcaption className="sr-only">{title}</figcaption>
      <ol
        className={cn(
          'grid h-44 md:h-64 lg:h-auto lg:min-h-0 lg:flex-1',
          weeks.length === 4 ? 'grid-cols-4' : 'grid-cols-5',
        )}
      >
        {weeks.map((week) => {
          const { days, isCurrent, total, compare } = week;
          const isSpent = total !== null && compareMoney(total, '0') > 0;

          return (
            <li key={days} className="flex min-h-0 min-w-0 flex-col">
              <span className="sr-only">{describeWeek(week, totalLabel, compareLabel)}</span>
              <span aria-hidden="true" className="flex min-h-0 flex-1 flex-col pt-7">
                <span className="relative flex min-h-0 flex-1 items-end justify-center">
                  {isSpent ? (
                    <CustomChartBar kind="spent" percent={percentOf(total, highest)}>
                      <span className={cn(isCurrent && 'font-semibold')}>
                        <span className="@2xl/weeks:hidden">{formatPesoShort(total)}</span>
                        <span className="hidden @2xl/weeks:inline">{formatPeso(total)}</span>
                      </span>
                    </CustomChartBar>
                  ) : null}
                  {total !== null && !isSpent ? <CustomChartBar kind="empty" /> : null}
                  {compare !== null && compareMoney(compare, '0') > 0 ? (
                    <span
                      style={{ bottom: `${percentOf(compare, highest)}%` }}
                      className="absolute left-1/2 h-0.5 w-4/5 max-w-12 -translate-x-1/2 translate-y-1/2 rounded-full bg-foreground"
                    />
                  ) : null}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'border-t border-input pt-1 text-center text-sm tabular-nums',
                  isCurrent ? 'font-semibold' : 'text-muted-foreground',
                )}
              >
                {isCurrent ? 'This week' : days}
              </span>
            </li>
          );
        })}
      </ol>
      {hasCompare ? (
        <div aria-hidden="true" className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-sm bg-brand" />
            {totalLabel}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-4 rounded-full bg-foreground" />
            {compareLabel}
          </span>
        </div>
      ) : null}
    </figure>
  );
};

export default CustomWeekBars;
