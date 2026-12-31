'use client';

import { X } from 'lucide-react';

import { getErrorId } from '@/components/custom/field-ids';
import { ICON_BUTTON_CLASSES } from '@/components/custom/icon-button-classes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { handleAmountChange } from '@/lib/number-input';

import type { MandatoryDraft } from '../lib/income-draft';

type CustomDeductionRowProps = {
  id: string;
  deduction: MandatoryDraft;
  nameError?: string;
  amountError?: string;
  onChange: (changes: Partial<MandatoryDraft>) => void;
  onRemove: () => void;
};

const CustomDeductionRow = ({
  id,
  deduction,
  nameError,
  amountError,
  onChange,
  onRemove,
}: CustomDeductionRowProps) => {
  const error = nameError ?? amountError;
  const removeLabel = `Remove ${deduction.name || 'this deduction'}`;

  return (
    <li className="flex flex-col gap-1 border-b py-2">
      <div className="grid grid-cols-[minmax(0,1fr)_8.5rem_3rem] items-center gap-2">
        <Input
          aria-label="Deduction name"
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? getErrorId(id) : undefined}
          value={deduction.name}
          placeholder="Name"
          maxLength={60}
          autoComplete="off"
          className="min-h-12 border-transparent px-0 hover:border-input focus-visible:px-2.5 md:text-base"
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-muted-foreground"
          >
            ₱
          </span>
          <Input
            id={id}
            aria-label={`${deduction.name || 'Deduction'}, amount in pesos`}
            aria-invalid={Boolean(amountError)}
            aria-describedby={amountError ? getErrorId(id) : undefined}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={deduction.amount}
            className="min-h-12 pr-2.5 pl-7 text-right tabular-nums md:text-base"
            onChange={(event) =>
              handleAmountChange(event, deduction.amount, (amount) => onChange({ amount }))
            }
          />
        </div>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                aria-label={removeLabel}
                className={ICON_BUTTON_CLASSES}
                onClick={onRemove}
              />
            }
          >
            <X aria-hidden="true" className="size-6" />
          </TooltipTrigger>
          <TooltipContent>{removeLabel}</TooltipContent>
        </Tooltip>
      </div>
      {error ? (
        <p id={getErrorId(id)} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  );
};

export default CustomDeductionRow;
