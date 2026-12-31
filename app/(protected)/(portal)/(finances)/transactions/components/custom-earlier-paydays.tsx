import type { ReactNode } from 'react';

import { formatDay } from '@/lib/dates';
import { compareMoney, formatPeso, subtractMoney } from '@/lib/money';

import CustomPaydayDetails from '../incomes/components/custom-payday-details';
import CustomPaydayList from '../incomes/components/custom-payday-list';
import CustomPaydayRow from '../incomes/components/custom-payday-row';
import CustomPayslipButton from '../incomes/components/custom-payslip-button';
import type { PaydayOptions, PaydayRow } from '../incomes/lib/payday-row';

type CustomEarlierPaydaysProps = {
  rows: PaydayRow[];
  options: PaydayOptions;
  lastId: string | null;
  lastActions: ReactNode;
};

const getLabel = ({ payday, period }: PaydayRow): string =>
  period
    ? `${formatDay(period.start)} to ${formatDay(period.end)}`
    : `${payday.name}, ${formatDay(payday.receivedOn)}`;

const renderValue = ({ period }: PaydayRow): ReactNode => {
  if (!period) return <span className="text-muted-foreground">All assigned</span>;
  const difference = compareMoney(period.left, '0');
  if (difference < 0) {
    return (
      <span className="font-medium text-warning">
        {formatPeso(subtractMoney('0', period.left))} over
      </span>
    );
  }
  return (
    <span className="text-muted-foreground">
      {difference === 0 ? 'All used' : `${formatPeso(period.left)} unspent`}
    </span>
  );
};

const CustomEarlierPaydays = ({
  rows,
  options,
  lastId,
  lastActions,
}: CustomEarlierPaydaysProps) => {
  const renderRow = (row: PaydayRow): ReactNode => (
    <CustomPaydayRow key={row.payday.id} label={getLabel(row)} value={renderValue(row)}>
      <CustomPaydayDetails payday={row.payday} period={row.period} leftLabel="Unspent" />
      {row.payday.id === lastId ? lastActions : null}
      <CustomPayslipButton payday={row.payday} options={options} />
    </CustomPaydayRow>
  );

  return (
    <section
      aria-labelledby="earlier-paydays"
      className="flex min-h-0 min-w-0 flex-col gap-2 lg:[@media(min-height:40rem)]:max-h-[calc(100dvh-(--spacing(100)))]"
    >
      <h2 id="earlier-paydays" className="shrink-0 text-base font-medium">
        Earlier
      </h2>
      <CustomPaydayList
        latest={rows.slice(0, 1).map(renderRow)}
        older={rows.slice(1).map(renderRow)}
        olderCount={Math.max(0, rows.length - 1)}
      />
    </section>
  );
};

export default CustomEarlierPaydays;
