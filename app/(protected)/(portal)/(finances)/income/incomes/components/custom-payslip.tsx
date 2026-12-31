'use client';

import { ChevronDown } from 'lucide-react';

import CustomFoldPanel from '@/components/custom/custom-fold-panel';
import { getDivisionClass } from '@/components/custom/division-classes';
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';
import { addMoney, compareMoney, formatPeso, subtractMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

import { toSplitParts } from '../lib/split-parts';
import type { Payday } from '../schemas';
import CustomPayslipLine from './custom-payslip-line';
import CustomSplitStrip from './custom-split-strip';

type CustomPayslipProps = {
  payday: Payday;
  budgets: { id: string; name: string }[];
};

const CustomPayslip = ({ payday, budgets }: CustomPayslipProps) => {
  const deducted = addMoney(...payday.deductions.map(({ amount }) => amount));
  const hasDeductions = payday.deductions.length > 0;
  const isBelowZero = compareMoney(payday.takeHome, '0') < 0;
  const unassigned = compareMoney(payday.unassigned, '0');
  const { parts, rest } = toSplitParts(payday, budgets);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col">
        <dl>
          <CustomPayslipLine
            label={payday.day === null ? payday.name : 'Salary'}
            value={formatPeso(payday.amount)}
          />
        </dl>
        {hasDeductions ? (
          <Collapsible>
            <CollapsibleTrigger className="group/deductions -mx-2 flex min-h-12 w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-4 rounded-lg px-2 text-left text-base transition-colors hover:bg-muted active:bg-muted motion-reduce:transition-none">
              <span className="flex items-center gap-1">
                Deductions
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 -rotate-90 text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/deductions:rotate-0 motion-reduce:transition-none"
                />
              </span>
              <span className="text-warning tabular-nums">−{formatPeso(deducted)}</span>
            </CollapsibleTrigger>
            <CustomFoldPanel>
              <dl className="flex flex-col border-l border-border pl-3">
                {payday.deductions.map(({ id, name, amount }) => (
                  <CustomPayslipLine key={id} label={name} value={`−${formatPeso(amount)}`} />
                ))}
              </dl>
            </CustomFoldPanel>
          </Collapsible>
        ) : null}
        <dl className="mt-2 flex items-baseline justify-between gap-4 border-t border-foreground pt-3">
          <dt className="text-base font-medium">Take-home pay</dt>
          <dd
            className={
              isBelowZero
                ? 'text-2xl font-semibold text-warning tabular-nums'
                : 'text-2xl font-semibold tabular-nums'
            }
          >
            {formatPeso(payday.takeHome)}
          </dd>
        </dl>
      </div>
      <div className="flex flex-col gap-3">
        <CustomSplitStrip parts={parts} rest={rest} isLarge />
        <dl className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
          {budgets.map(({ id, name }, position) => {
            const share = payday.shares.find(({ budgetId }) => budgetId === id);
            return (
              <div key={id} className="flex min-h-9 items-center justify-between gap-3 text-base">
                <dt className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn('size-2.5 shrink-0 rounded-xs', getDivisionClass(position))}
                  />
                  <span className="min-w-0 wrap-anywhere">{name}</span>
                  {share?.percent === null || share === undefined ? null : (
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {share.percent}%
                    </span>
                  )}
                </dt>
                <dd className="tabular-nums">{formatPeso(share?.amount ?? '0')}</dd>
              </div>
            );
          })}
        </dl>
        {unassigned === 0 ? null : (
          <p
            className={cn(
              'flex items-baseline justify-between gap-4 text-base',
              unassigned < 0 && 'font-medium text-warning',
            )}
          >
            <span>{unassigned < 0 ? 'Over take-home pay by' : 'Unassigned'}</span>
            <span className="tabular-nums">
              {formatPeso(unassigned < 0 ? subtractMoney('0', payday.unassigned) : payday.unassigned)}
            </span>
          </p>
        )}
      </div>
    </div>
  );
};

export default CustomPayslip;
