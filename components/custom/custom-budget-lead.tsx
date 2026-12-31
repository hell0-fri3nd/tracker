import type { ReactNode } from 'react';
import Link from 'next/link';

import type { LeadLine } from '@/lib/budget-headline';
import { ROUTES } from '@/lib/routes';

import CustomMoneyFill from './custom-money-fill';
import { getLinkButtonClasses } from './link-button-classes';

type CustomBudgetLeadProps = {
  value: string;
  words: string;
  line: LeadLine;
  percent: number | null;
  isOver: boolean;
  budgetName: string;
  mark?: ReactNode;
};

const MAX_DISPLAY_DIGITS = 7;

const LINK_CLASSES = 'underline underline-offset-4 hover:text-foreground';

const renderLine = (line: LeadLine, budgetName: string): ReactNode => {
  if (line.kind === 'share') {
    return (
      <>
        {line.amount} {line.words},{' '}
        <Link href={ROUTES.preferences} className={LINK_CLASSES}>
          {line.percent}%
        </Link>{' '}
        of your take-home pay
      </>
    );
  }
  if (line.kind === 'hand') return `${line.amount} ${line.words}, set by hand`;
  if (line.kind === 'over') {
    return `${line.amount} this pay period. Cover it with a move from another budget.`;
  }
  if (line.kind === 'no-salary') return 'No salary in this pay period yet';
  if (line.kind === 'zero') return `${budgetName} has 0% of your take-home pay`;
  return line.text;
};

const renderAction = (line: LeadLine): ReactNode => {
  if (line.kind === 'zero') {
    return (
      <Link href={ROUTES.preferences} className={getLinkButtonClasses('outline', 'w-fit')}>
        Change percentages
      </Link>
    );
  }
  if (line.kind === 'no-salary') {
    return (
      <Link href={ROUTES.income} className={getLinkButtonClasses('outline', 'w-fit')}>
        Go to Income
      </Link>
    );
  }
  return null;
};

const CustomBudgetLead = ({
  value,
  words,
  line,
  percent,
  isOver,
  budgetName,
  mark,
}: CustomBudgetLeadProps) => {
  const isLarge = value.replace(/\D/g, '').length > MAX_DISPLAY_DIGITS;
  const action = renderAction(line);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <span className={isOver ? 'min-w-0 text-warning' : 'min-w-0'}>
            <span
              className={
                isLarge
                  ? 'text-total font-semibold tracking-tight whitespace-nowrap tabular-nums'
                  : 'text-display font-semibold tracking-tight whitespace-nowrap tabular-nums'
              }
            >
              {value}
            </span>
          </span>
          {mark}
          {words ? <span className="min-w-0 text-lg font-medium wrap-anywhere">{words}</span> : null}
        </p>
        <p className="max-w-prose text-sm text-muted-foreground tabular-nums">
          {renderLine(line, budgetName)}
        </p>
      </div>
      {percent === null ? null : (
        <CustomMoneyFill
          percent={percent}
          isOver={isOver}
          className="h-3 [&>span]:transition-[width] [&>span]:duration-240 [&>span]:ease-out motion-reduce:[&>span]:transition-none"
        />
      )}
      {action}
    </div>
  );
};

export default CustomBudgetLead;
