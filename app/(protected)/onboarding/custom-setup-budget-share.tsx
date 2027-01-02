'use client';

import { type FocusEvent, useId } from 'react';

import { ChevronDown } from 'lucide-react';

import type {
  PlanDraftRow,
  PlanRow,
} from '@/app/(protected)/(portal)/(settings)/preferences/split/lib/plan-draft';
import CustomIcon from '@/components/custom/custom-icon';
import { getDescribedBy, getErrorId, getHintId } from '@/components/custom/field-ids';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { WalletIconName } from '@/lib/icon-names';
import { padAmount } from '@/lib/money';
import { formatAmountInput, handleAmountBlur, handleAmountChange, handlePercentChange } from '@/lib/number-input';
import { cn } from '@/lib/utils';
import type { SetupSplitMode } from '@/stores/onboarding-store';

import { getSetupBudgetFacts } from './setup-budgets';

type SetupBudgetWalletField = {
  value: string;
  options: { value: string; label: string; icon: WalletIconName }[];
  onChange: (walletId: string) => void;
};

type CustomSetupBudgetShareProps = {
  row: PlanRow;
  mode: SetupSplitMode;
  errors: Partial<Record<'percent' | 'amount', string>>;
  wallet?: SetupBudgetWalletField;
  onChange: (changes: Partial<PlanDraftRow>) => void;
};

// Three columns on every width: the budget, its share, its amount. Where the money is
// kept is a quiet second line under the name ("[logo] BDO"), and that whole name area
// is the button that changes it, a 48px+ target (Fitts). A separate wallet box made
// five controls per row and felt cramped on phones (Hick, cognitive load).
const ROW_GRID =
  'grid grid-cols-[1.5rem_minmax(0,1fr)_4.5rem_7rem] items-center gap-2 sm:grid-cols-[1.5rem_minmax(0,1fr)_5rem_8rem] sm:gap-3';

const handleFocus = (event: FocusEvent<HTMLInputElement>) => event.currentTarget.select();

const CustomSetupBudgetShare = ({
  row,
  mode,
  errors,
  wallet,
  onChange,
}: CustomSetupBudgetShareProps) => {
  const id = useId();
  const { icon, hint } = getSetupBudgetFacts(row.id);
  const percent = row.isTyped ? String(row.share) : row.percent;
  const amount = row.isTyped ? row.amount : padAmount(row.pesos);
  const isEmpty = row.share === 0;
  const error = errors.percent ?? errors.amount;
  const getFieldProps = (fieldError?: string) => ({
    'aria-invalid': Boolean(fieldError),
    'aria-describedby': getDescribedBy(id, fieldError, hint),
  });

  return (
    <li className="flex flex-col gap-1">
      <div className={ROW_GRID}>
        <CustomIcon name={icon} size={24} />
        {wallet ? (
          <Select
            items={wallet.options}
            value={wallet.value === '' ? null : wallet.value}
            onValueChange={(next) => {
              if (next !== null) wallet.onChange(next);
            }}
          >
            <SelectTrigger
              aria-label={`${row.name}, kept in`}
              className="min-h-14 w-full rounded-xl border-transparent whitespace-normal bg-transparent px-2 py-1 text-left hover:bg-foreground/5 dark:bg-transparent [&>svg:last-child]:hidden"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={cn('text-base font-medium wrap-break-word', isEmpty && 'text-muted-foreground')}>
                  {row.name}
                </span>
                <SelectValue className="gap-1.5 text-sm text-muted-foreground">
                  {(value: string | null) => {
                    const picked = wallet.options.find((option) => option.value === value);
                    return picked ? (
                      <>
                        <CustomIcon name={picked.icon} size={16} />
                        <span className="min-w-0 wrap-break-word">{picked.label}</span>
                        <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
                      </>
                    ) : null;
                  }}
                </SelectValue>
              </span>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className="min-w-56 shadow-none">
              {wallet.options.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="min-h-12 gap-3 px-3 text-base *:whitespace-normal"
                >
                  <CustomIcon name={option.icon} size={24} />
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <p className={cn('px-2 text-base font-medium wrap-break-word', isEmpty && 'text-muted-foreground')}>
            {row.name}
          </p>
        )}
        {mode === 'manual' ? (
          <p className="pr-2 text-right text-base text-muted-foreground tabular-nums">
            <span className="sr-only">{row.name}, </span>
            {row.share}%
          </p>
        ) : (
          <div className="relative">
            <Input
              {...getFieldProps(errors.percent)}
              aria-label={`${row.name}, percentage`}
              inputMode="decimal"
              autoComplete="off"
              value={percent}
              className="min-h-12 rounded-xl pr-6 pl-1 text-right tabular-nums md:text-base"
              onFocus={handleFocus}
              onChange={(event) =>
                handlePercentChange(event, percent, (typed) =>
                  onChange({ percent: typed, isTyped: false }),
                )
              }
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-muted-foreground"
            >
              %
            </span>
          </div>
        )}
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-muted-foreground"
          >
            ₱
          </span>
          <Input
            {...getFieldProps(errors.amount)}
            aria-label={`${row.name}, amount in pesos`}
            inputMode="decimal"
            autoComplete="off"
            value={formatAmountInput(amount)}
            className="min-h-12 rounded-xl pr-2.5 pl-7 text-right tabular-nums md:text-base"
            onFocus={handleFocus}
            onChange={(event) =>
              handleAmountChange(event, amount, (typed) =>
                onChange({ amount: typed, isTyped: true }),
              )
            }
            onBlur={() => handleAmountBlur(amount, (typed) => onChange({ amount: typed, isTyped: true }))}
          />
        </div>
      </div>
      {hint ? (
        <p id={getHintId(id)} className="pl-10 text-sm text-muted-foreground sm:pl-11">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={getErrorId(id)} role="alert" className="pl-10 text-sm text-destructive sm:pl-11">
          {error}
        </p>
      ) : null}
    </li>
  );
};

export default CustomSetupBudgetShare;
