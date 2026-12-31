'use client';

import CustomChartBar from '@/components/custom/custom-chart-bar';
import { formatDay, formatWeekday } from '@/lib/dates';
import { compareMoney, formatPeso, percentOf } from '@/lib/money';
import { cn } from '@/lib/utils';

export type WeekDay = { date: string; amount: string; isLogged: boolean };

type CustomWeekChartProps = {
  days: WeekDay[];
  today: string;
  selected: string | null;
  onSelect: (date: string) => void;
};

const CustomWeekChart = ({ days, today, selected, onSelect }: CustomWeekChartProps) => {
  const highest = days.reduce(
    (top, { amount }) => (compareMoney(amount, top) > 0 ? amount : top),
    '0.00',
  );

  return (
    <ol className="grid grid-cols-7">
      {days.map(({ date, amount, isLogged }) => {
        const isSelected = date === selected;
        const isToday = date === today;
        const day = isToday ? 'Today' : formatWeekday(date);

        return (
          <li key={date} className="min-w-0">
            <button
              type="button"
              aria-expanded={isSelected}
              aria-label={`${day}, ${formatDay(date)}, ${isLogged ? formatPeso(amount) : 'not logged'}`}
              className={cn(
                'flex w-full cursor-pointer flex-col items-center rounded-xl py-2 transition-colors hover:bg-muted/50 active:bg-muted motion-reduce:transition-none',
                isSelected && 'bg-muted',
              )}
              onClick={() => onSelect(date)}
            >
              <span className="flex h-28 w-full flex-col items-center justify-end pt-6 @4xl:h-32">
                {isLogged ? (
                  <CustomChartBar kind="spent" percent={percentOf(amount, highest)}>
                    <span
                      className={cn(
                        isToday && 'font-semibold',
                        !isToday && !isSelected && 'hidden @xl:inline',
                      )}
                    >
                      {formatPeso(amount)}
                    </span>
                  </CustomChartBar>
                ) : (
                  <>
                    <span className="pb-1 text-center text-xs leading-tight text-muted-foreground">Not logged</span>
                    <CustomChartBar kind="empty" />
                  </>
                )}
              </span>
              <span
                className={cn(
                  'w-full border-t border-input pt-1 text-sm',
                  isToday ? 'font-semibold' : 'text-muted-foreground',
                )}
              >
                {day}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
};

export default CustomWeekChart;
