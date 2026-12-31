'use client';

import { useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import CustomTextButton from '@/components/custom/custom-text-button';
import { Button } from '@/components/ui/button';
import { formatPeso } from '@/lib/money';
import { cn } from '@/lib/utils';

import { getIncomeName } from '../lib/income-name';
import type { Payday } from '../schemas';
import CustomAllocateForm, { type AssignBudget } from './custom-allocate-form';

type CustomUnassignedStripProps = {
  paydays: Payday[];
  budgets: AssignBudget[];
};

const countMore = (count: number): string =>
  count === 1 ? '1 more unassigned' : `${count} more unassigned`;

const CustomUnassignedStrip = ({ paydays, budgets }: CustomUnassignedStripProps) => {
  const [position, setPosition] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const shown = paydays[position % paydays.length];
  if (!shown) return null;
  const amount = formatPeso(shown.unassigned);
  const isFirst = position % paydays.length === 0;
  const moreCount = paydays.length - 1;

  return (
    <section aria-label="Needs you" className="flex flex-col gap-3 rounded-2xl bg-card p-4 md:p-5">
      <p aria-live="polite" className="text-base font-medium wrap-anywhere">
        <span className="tabular-nums">{amount}</span> of your {getIncomeName(shown)} is unassigned
      </p>
      <div aria-hidden="true" className="h-2.5 rounded-xs border border-dashed border-muted-foreground" />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          type="button"
          variant={isFirst ? 'default' : 'outline'}
          className={cn('min-h-12 w-full px-4 text-base sm:w-auto', !isFirst && 'border-input')}
          onClick={() => setIsOpen(true)}
        >
          Assign {amount}
        </Button>
        {moreCount > 0 ? (
          <CustomTextButton onClick={() => setPosition(position + 1)}>
            {isFirst ? countMore(moreCount) : 'Show the next one'}
          </CustomTextButton>
        ) : null}
      </div>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="Assign money">
        <CustomAllocateForm
          key={shown.id}
          payday={shown}
          budgets={budgets}
          onDone={() => setIsOpen(false)}
        />
      </CustomDialog>
    </section>
  );
};

export default CustomUnassignedStrip;
