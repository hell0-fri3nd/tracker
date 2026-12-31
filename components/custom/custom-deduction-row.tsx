'use client';

import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { formatAmountInput, handleAmountBlur, handleAmountChange } from '@/lib/number-input';

import type { DeductionDraft } from './deduction-drafts';
import { getErrorId } from './field-ids';
import { ICON_BUTTON_CLASSES } from './icon-button-classes';

type CustomDeductionRowProps = {
  id: string;
  deduction: DeductionDraft;
  isNameFixed: boolean;
  nameError?: string;
  amountError?: string;
  onChange: (changes: Partial<DeductionDraft>) => void;
  onRemove: () => void;
};

const CustomDeductionRow = ({
  id,
  deduction,
  isNameFixed,
  nameError,
  amountError,
  onChange,
  onRemove,
}: CustomDeductionRowProps) => {
  const error = nameError ?? amountError;
  const name = deduction.name.trim();
  const removeLabel = `Remove ${name || 'this deduction'}`;
  const errorId = error ? getErrorId(id) : undefined;

  return (
    <li className="flex flex-col gap-1">
      <div className="grid min-h-14 grid-cols-[minmax(0,1fr)_8.5rem_3rem] items-center gap-2">
        {isNameFixed ? (
          <span className="min-w-0 text-base wrap-anywhere">{deduction.name}</span>
        ) : (
          <Input
            id={`${id}-name`}
            aria-label="Deduction name, such as a loan"
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? errorId : undefined}
            value={deduction.name}
            placeholder="Name"
            maxLength={60}
            autoComplete="off"
            className="min-h-12 rounded-xl text-base md:text-base"
            onChange={(event) => onChange({ name: event.target.value })}
          />
        )}
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground"
          >
            ₱
          </span>
          <Input
            id={id}
            aria-label={`${name || 'Deduction'}, amount in pesos`}
            aria-invalid={Boolean(amountError)}
            aria-describedby={amountError ? errorId : undefined}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={formatAmountInput(deduction.amount)}
            className="min-h-12 rounded-xl pr-3 pl-8 text-right text-base tabular-nums md:text-base"
            onChange={(event) =>
              handleAmountChange(event, deduction.amount, (amount) => onChange({ amount }))
            }
            onBlur={() => handleAmountBlur(deduction.amount, (amount) => onChange({ amount }))}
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
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  );
};

export default CustomDeductionRow;
