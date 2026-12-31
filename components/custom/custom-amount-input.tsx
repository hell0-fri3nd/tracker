'use client';

import { formatAmountInput, handleAmountBlur, handleAmountChange } from '@/lib/number-input';

import { getDescribedBy, getErrorId, getHintId } from './field-ids';

type CustomAmountInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  hasAutoFocus?: boolean;
};

const CustomAmountInput = ({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  hasAutoFocus = false,
}: CustomAmountInputProps) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={id} className="sr-only">
      {label}
    </label>
    <div className="flex items-center gap-2 border-b-2 border-input pb-2 transition-colors focus-within:border-primary has-aria-invalid:border-destructive motion-reduce:transition-none">
      <span aria-hidden="true" className="text-total font-medium text-muted-foreground sm:text-display">
        ₱
      </span>
      <input
        id={id}
        name={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        autoFocus={hasAutoFocus}
        value={formatAmountInput(value)}
        placeholder="0"
        aria-invalid={Boolean(error)}
        aria-describedby={getDescribedBy(id, error, hint)}
        className="h-14 w-full min-w-0 bg-transparent text-total font-medium sm:h-16 sm:text-display tabular-nums caret-brand outline-none placeholder:text-muted-foreground"
        onChange={(event) => handleAmountChange(event, value, onChange)}
        onBlur={() => handleAmountBlur(value, onChange)}
      />
    </div>
    {hint ? (
      <p id={getHintId(id)} className="text-sm text-muted-foreground">
        {hint}
      </p>
    ) : null}
    {error ? (
      <p id={getErrorId(id)} role="alert" className="text-sm text-destructive">
        {error}
      </p>
    ) : null}
  </div>
);

export default CustomAmountInput;
