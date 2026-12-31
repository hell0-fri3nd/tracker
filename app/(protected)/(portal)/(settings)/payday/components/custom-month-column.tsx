import type { PaydaySetup } from '@/app/(protected)/(portal)/(finances)/income/interface';
import type { WalletIconName } from '@/lib/icon-names';
import { cn } from '@/lib/utils';

import { DAYS_IN_BAND, getPeriodLabel } from '../lib/month-band';
import CustomPaydayBlock from './custom-payday-block';

type CustomMonthColumnProps = {
  setups: PaydaySetup[];
  walletIcons: Record<string, WalletIconName | undefined>;
};

type ColumnItem =
  | { kind: 'day'; key: string; day: number }
  | { kind: 'period'; key: string; label: string }
  | { kind: 'payday'; key: string; setup: PaydaySetup };

const listItems = (setups: PaydaySetup[]): ColumnItem[] => {
  const first = setups[0];
  const last = setups.at(-1);
  if (!first || !last) return [];
  const startItems: ColumnItem[] =
    first.day > 1
      ? [
          { kind: 'day', key: 'start', day: 1 },
          { kind: 'period', key: 'wrap', label: getPeriodLabel(last.day, first.day) },
        ]
      : [];
  const paydayItems = setups.flatMap((setup, index): ColumnItem[] => {
    const next = setups[index + 1];
    const payday: ColumnItem = { kind: 'payday', key: setup.id, setup };
    if (next) {
      return [payday, { kind: 'period', key: `after-${setup.day}`, label: getPeriodLabel(setup.day, next.day) }];
    }
    if (first.day === 1 || setups.length === 1) {
      return [payday, { kind: 'period', key: 'tail', label: getPeriodLabel(setup.day, first.day) }];
    }
    return [payday];
  });
  const endItems: ColumnItem[] =
    last.day < DAYS_IN_BAND ? [{ kind: 'day', key: 'end', day: DAYS_IN_BAND }] : [];

  return [...startItems, ...paydayItems, ...endItems];
};

const CustomMonthColumn = ({ setups, walletIcons }: CustomMonthColumnProps) => (
  <ol className="flex flex-col">
    {listItems(setups).map((item) => (
      <li key={item.key} className="relative grid grid-cols-[2rem_1rem_minmax(0,1fr)] gap-x-3">
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-13 w-px -translate-x-1/2 bg-input"
        />
        {item.kind === 'day' ? (
          <span aria-hidden="true" className="col-start-1 py-2 text-xs text-muted-foreground tabular-nums">
            {item.day}
          </span>
        ) : null}
        {item.kind === 'period' ? (
          <span aria-hidden="true" className="col-start-3 py-3 text-sm text-muted-foreground">
            {item.label}
          </span>
        ) : null}
        {item.kind === 'payday' ? (
          <>
            <span
              aria-hidden="true"
              className="col-start-1 pt-5 text-xs font-semibold tabular-nums"
            >
              {item.setup.day}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                'relative col-start-2 mt-5 size-3.5 justify-self-center rounded-full border-2 border-brand',
                item.setup.isOn ? 'bg-brand' : 'bg-card',
              )}
            />
            <div className="col-start-3 py-1">
              <CustomPaydayBlock
                key={`${item.setup.id}-${item.setup.isOn}`}
                setup={item.setup}
                walletIcon={walletIcons[item.setup.walletId]}
              />
            </div>
          </>
        ) : null}
      </li>
    ))}
  </ol>
);

export default CustomMonthColumn;
