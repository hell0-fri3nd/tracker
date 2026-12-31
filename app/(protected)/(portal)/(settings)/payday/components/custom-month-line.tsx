import type { PaydaySetup } from '@/app/(protected)/(portal)/(finances)/income/interface';
import type { WalletIconName } from '@/lib/icon-names';
import { cn } from '@/lib/utils';

import { BLOCK_COLUMNS, DAYS_IN_BAND, listPeriods, placeBlocks } from '../lib/month-band';
import CustomPaydayBlock from './custom-payday-block';

type CustomMonthLineProps = {
  setups: PaydaySetup[];
  walletIcons: Record<string, WalletIconName | undefined>;
};

const CustomMonthLine = ({ setups, walletIcons }: CustomMonthLineProps) => {
  const days = setups.map(({ day }) => day);
  const labels = [...new Set([1, ...days, DAYS_IN_BAND])];
  const blocks = placeBlocks(days);

  return (
    <div className="grid grid-cols-[repeat(31,minmax(0,1fr))] gap-y-2">
      {labels.map((day) => (
        <span
          key={`label-${day}`}
          aria-hidden="true"
          style={{ gridColumn: day, gridRow: 1 }}
          className={cn(
            'justify-self-center text-xs text-muted-foreground tabular-nums',
            days.includes(day) && 'font-semibold text-foreground',
          )}
        >
          {day}
        </span>
      ))}
      <span
        aria-hidden="true"
        style={{ gridColumn: '1 / -1', gridRow: 2 }}
        className="h-px self-center bg-input"
      />
      {blocks.map(({ day, row }) => (
        <span
          key={`stem-${day}`}
          aria-hidden="true"
          style={{ gridColumn: day, gridRow: `2 / ${row}` }}
          className="w-px justify-self-center bg-input"
        />
      ))}
      {setups.map(({ day, isOn }) => (
        <span
          key={`stop-${day}`}
          aria-hidden="true"
          style={{ gridColumn: day, gridRow: 2 }}
          className={cn(
            'relative size-3.5 justify-self-center rounded-full border-2 border-brand',
            isOn ? 'bg-brand' : 'bg-card',
          )}
        />
      ))}
      {listPeriods(days).map(({ key, from, to, label }) => (
        <span
          key={key}
          aria-hidden="true"
          style={{ gridColumn: `${from} / ${to}`, gridRow: 3 }}
          className="min-w-0 truncate px-2 text-center text-sm text-muted-foreground"
        >
          {label}
        </span>
      ))}
      {blocks.map(({ day, start, row }) => {
        const setup = setups.find((item) => item.day === day);
        if (!setup) return null;
        return (
          <div
            key={`block-${setup.id}-${setup.isOn}`}
            style={{ gridColumn: `${start} / span ${BLOCK_COLUMNS}`, gridRow: row }}
            className="relative z-10 min-w-0 pt-1"
          >
            <CustomPaydayBlock setup={setup} walletIcon={walletIcons[setup.walletId]} />
          </div>
        );
      })}
    </div>
  );
};

export default CustomMonthLine;
