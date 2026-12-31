'use client';

import { getErrorId } from '@/components/custom/field-ids';
import { Input } from '@/components/ui/input';
import { formatAmountInput, handleAmountBlur, handleAmountChange, handlePercentChange } from '@/lib/number-input';

type CustomAssignRowProps = {
  id: string;
  name: string;
  amount: string;
  percent: string;
  error?: string;
  onAmountChange: (amount: string) => void;
  onPercentChange: (percent: string) => void;
};

const CustomAssignRow = ({
  id,
  name,
  amount,
  percent,
  error,
  onAmountChange,
  onPercentChange,
}: CustomAssignRowProps) => (
  <li className="flex flex-col gap-1">
    <div className="grid min-h-14 grid-cols-[minmax(0,1fr)_5.5rem_8.5rem] items-center gap-2 max-sm:grid-cols-[5.5rem_minmax(0,1fr)]">
      <label htmlFor={id} className="min-w-0 text-base wrap-anywhere max-sm:col-span-2">
        {name}
      </label>
      <div className="relative">
        <Input
          aria-label={`${name}, percentage of take-home pay`}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          value={percent}
          className="min-h-12 rounded-xl pr-7 pl-3 text-right text-base tabular-nums md:text-base"
          onChange={(event) => handlePercentChange(event, percent, onPercentChange)}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-foreground"
        >
          %
        </span>
      </div>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground"
        >
          ₱
        </span>
        <Input
          id={id}
          aria-label={`${name}, amount in pesos`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? getErrorId(id) : undefined}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          value={formatAmountInput(amount)}
          className="min-h-12 rounded-xl pr-3 pl-8 text-right text-base tabular-nums md:text-base"
          onChange={(event) => handleAmountChange(event, amount, onAmountChange)}
          onBlur={() => handleAmountBlur(amount, onAmountChange)}
        />
      </div>
    </div>
    {error ? (
      <p id={getErrorId(id)} role="alert" className="text-sm text-destructive">
        {error}
      </p>
    ) : null}
  </li>
);

export default CustomAssignRow;
