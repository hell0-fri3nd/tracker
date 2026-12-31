import Link from 'next/link';

import CustomLead from '@/components/custom/custom-lead';
import { daysBetween, formatDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';
import { formatOrdinal } from '@/lib/paydays';
import { ROUTES } from '@/lib/routes';

import type { Payday } from '../incomes/schemas';

type CustomIncomeLeadProps = {
  next?: Payday;
  current?: Payday;
  onDays: number[];
  today: string;
};

const getWait = (days: number): string => {
  if (days <= 0) return 'today';
  if (days === 1) return 'tomorrow';
  return `in ${days} days`;
};

const listDays = (days: number[]): string => days.map(formatOrdinal).join(' and ');

const CustomIncomeLead = ({ next, current, onDays, today }: CustomIncomeLeadProps) => {
  if (onDays.length === 0 || !next) {
    return (
      <CustomLead value="No payday on">
        <p className="text-sm text-muted-foreground">
          Turn on a payday in Payday settings, or add other income.
        </p>
      </CustomLead>
    );
  }

  return (
    <CustomLead
      value={formatDay(next.receivedOn)}
      words={`next payday, ${getWait(daysBetween(today, next.receivedOn))}`}
    >
      <p className="text-sm text-muted-foreground tabular-nums">
        {current
          ? `${formatPeso(current.takeHome)} came in on ${formatDay(current.receivedOn)}.`
          : `${formatPeso(next.takeHome)} take-home pay expected.`}
      </p>
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
        <span>Salary every {listDays(onDays)}.</span>
        <Link
          href={ROUTES.payday}
          className="flex min-h-12 items-center rounded-lg text-foreground underline underline-offset-4"
        >
          Change in Payday settings
        </Link>
      </p>
    </CustomLead>
  );
};

export default CustomIncomeLead;
