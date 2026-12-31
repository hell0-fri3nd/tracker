'use client';

import CustomField from '@/components/custom/custom-field';
import { getDescribedBy } from '@/components/custom/field-ids';
import { Input } from '@/components/ui/input';
import { formatAmountInput, handleAmountBlur, handleAmountChange } from '@/lib/number-input';

type CustomSahodAmountProps = {
  id: string;
  label: string;
  hint: string;
  value: string;
  error?: string;
  hasAutoFocus?: boolean;
  onChange: (value: string) => void;
};

const CustomSahodAmount = ({
  id,
  label,
  hint,
  value,
  error,
  hasAutoFocus = false,
  onChange,
}: CustomSahodAmountProps) => (
  <CustomField id={id} label={label} error={error} hint={hint}>
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-3xl font-medium text-muted-foreground"
      >
        ₱
      </span>
      <Input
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
        className="min-h-16 rounded-xl bg-card pr-3 pl-11 text-3xl font-medium tabular-nums md:text-3xl"
        onChange={(event) => handleAmountChange(event, value, onChange)}
        onBlur={() => handleAmountBlur(value, onChange)}
      />
    </div>
  </CustomField>
);

export default CustomSahodAmount;
