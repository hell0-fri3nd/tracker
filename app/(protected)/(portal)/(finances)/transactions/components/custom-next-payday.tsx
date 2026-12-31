import type { ReactNode } from 'react';
import Link from 'next/link';

import CustomSection from '@/components/custom/custom-section';
import { daysBetween, formatDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';
import { SETTINGS_EDITS } from '@/lib/routes';

import CustomPayslipButton from '../incomes/components/custom-payslip-button';
import CustomPayslipLine from '../incomes/components/custom-payslip-line';
import type { PaydayOptions } from '../incomes/lib/payday-row';
import type { Payday } from '../incomes/schemas';
import CustomFold from './custom-fold';

type CustomNextPaydayProps = {
  next?: Payday;
  today: string;
  days: string;
  options: PaydayOptions;
  action: ReactNode;
};

const getWaitText = (daysLeft: number): string =>
  daysLeft === 1 ? 'tomorrow' : `in ${daysLeft} days`;

const CustomNextPayday = ({ next, today, days, options, action }: CustomNextPaydayProps) => (
  <CustomSection title="Next payday" action={action}>
    {next ? (
      <CustomFold
        title={formatDay(next.receivedOn)}
        note={getWaitText(daysBetween(today, next.receivedOn))}
        trailing={formatPeso(next.takeHome)}
      >
        <div className="flex flex-col gap-4 px-4 pt-2 pb-4">
          <dl>
            <CustomPayslipLine label="Salary" value={formatPeso(next.amount)} />
            {next.deductions.map(({ id, name, amount }) => (
              <CustomPayslipLine key={id} label={name} value={`−${formatPeso(amount)}`} />
            ))}
            <CustomPayslipLine label="Take-home pay" value={formatPeso(next.takeHome)} isTotal />
          </dl>
          <CustomPayslipButton payday={next} options={options} />
        </div>
      </CustomFold>
    ) : null}
    <div className="flex flex-wrap items-center justify-between gap-x-4">
      <p className="min-w-0 text-base text-muted-foreground">Arrives on the {days}</p>
      <Link
        href={SETTINGS_EDITS.salary}
        className="flex min-h-12 items-center rounded-lg text-base underline underline-offset-4"
      >
        Edit in Settings
      </Link>
    </div>
  </CustomSection>
);

export default CustomNextPayday;
