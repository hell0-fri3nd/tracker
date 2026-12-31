'use client';

import { type ReactNode, useState } from 'react';

import { ChevronDown, Plus } from 'lucide-react';

import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomTextButton from '@/components/custom/custom-text-button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { createId } from '@/lib/id';
import { compareMoney, formatPeso } from '@/lib/money';

import { isSuggestedDeduction, type MandatoryDraft } from '../lib/income-draft';
import CustomDeductionRow from './custom-deduction-row';

type CustomDeductionsProps = {
  id: string;
  deductions: MandatoryDraft[];
  total: string;
  errors: Record<string, string>;
  action?: ReactNode;
  onChange: (deductions: MandatoryDraft[]) => void;
};

const CustomDeductions = ({
  id,
  deductions,
  total,
  errors,
  action,
  onChange,
}: CustomDeductionsProps) => {
  const hasError = Object.keys(errors).some((path) => path.startsWith('deductions'));
  const [isOpen, setIsOpen] = useState(false);
  const [hadError, setHadError] = useState(false);
  const rows = deductions.map((row, position) => ({
    row,
    id: `${id}-${position}`,
    nameError: errors[`deductions.${position}.name`],
    amountError: errors[`deductions.${position}.amount`],
  }));
  const suggested = rows.filter(({ row }) => isSuggestedDeduction(row));
  const added = rows.filter(({ row }) => !isSuggestedDeduction(row));
  const names = suggested.map(({ row }) => row.name).join(', ');
  const summary = compareMoney(total, '0') > 0 ? `${formatPeso(total)} in total` : names;

  if (hasError !== hadError) {
    setHadError(hasError);
    if (hasError) setIsOpen(true);
  }

  const update = (key: string, changes: Partial<MandatoryDraft>) =>
    onChange(deductions.map((row) => (row.key === key ? { ...row, ...changes } : row)));

  return (
    <Collapsible open={isOpen} onOpenChange={(isNext) => setIsOpen(isNext || hasError)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 sm:grid sm:grid-cols-2">
        <CollapsibleTrigger className="group/toggle flex min-h-14 cursor-pointer items-center gap-3 sm:justify-between rounded-lg text-left">
          <span className="flex min-w-0 flex-col">
            <span className="text-base font-medium">Deductions (optional)</span>
            {summary ? (
              <span className="text-sm text-muted-foreground tabular-nums">{summary}</span>
            ) : null}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="size-6 shrink-0 transition-transform duration-200 ease-out group-data-panel-open/toggle:rotate-180 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
        {action ? <div className="flex sm:justify-end">{action}</div> : null}
      </div>
      <CollapsibleContent className="-mx-1 h-(--collapsible-panel-height) overflow-hidden px-1 transition-[height] duration-200 ease-out data-ending-style:h-0 data-ending-style:ease-in data-starting-style:h-0 motion-reduce:transition-none">
        <div className="flex flex-col gap-3 pt-2 pb-1">
          <p className="text-sm text-muted-foreground">
            Leave out any you do not pay. If you add deductions, enter your salary before deductions above.
          </p>
          {suggested.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {suggested.map(({ row, id: rowId, nameError, amountError }) => (
                <CustomMoneyField
                  key={row.key}
                  id={rowId}
                  label={row.name}
                  value={row.amount}
                  error={amountError ?? nameError}
                  onChange={(amount) => update(row.key, { amount })}
                />
              ))}
            </div>
          ) : null}
          {added.length > 0 ? (
            <ul className="flex flex-col">
              {added.map(({ row, id: rowId, nameError, amountError }) => (
                <CustomDeductionRow
                  key={row.key}
                  id={rowId}
                  deduction={row}
                  nameError={nameError}
                  amountError={amountError}
                  onChange={(changes) => update(row.key, changes)}
                  onRemove={() => onChange(deductions.filter(({ key }) => key !== row.key))}
                />
              ))}
            </ul>
          ) : null}
          {errors.deductions ? (
            <p role="alert" className="text-sm text-destructive">
              {errors.deductions}
            </p>
          ) : null}
          <CustomTextButton
            className="self-start"
            onClick={() => onChange([...deductions, { key: createId(), name: '', amount: '' }])}
          >
            <Plus aria-hidden="true" className="size-5" />
            Add deduction
          </CustomTextButton>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default CustomDeductions;
