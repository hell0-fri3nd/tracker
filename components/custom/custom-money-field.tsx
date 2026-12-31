'use client';

import { Input } from '@/components/ui/input';
import { formatAmountInput, handleAmountBlur, handleAmountChange } from '@/lib/number-input';

import CustomField from './custom-field';
import { getDescribedBy } from './field-ids';

type CustomMoneyFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  onBlur?: () => void;
  isDisabled?: boolean;
};

const CustomMoneyField = ({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder = '0',
  onBlur,
  isDisabled,
}: CustomMoneyFieldProps) => (
  <CustomField id={id} label={label} error={error} hint={hint}>
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base text-muted-foreground"
      >
        ₱
      </span>
      <Input
        id={id}
        name={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={formatAmountInput(value)}
        placeholder={placeholder}
        disabled={isDisabled}
        aria-invalid={Boolean(error)}
        aria-describedby={getDescribedBy(id, error, hint)}
        className="min-h-12 rounded-xl pr-3 pl-8 tabular-nums md:text-base"
        onBlur={() => {
          handleAmountBlur(value, onChange);
          onBlur?.();
        }}
        onChange={(event) => handleAmountChange(event, value, onChange)}
      />
    </div>
  </CustomField>
);

export default CustomMoneyField;
