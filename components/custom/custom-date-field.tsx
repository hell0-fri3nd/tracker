'use client';

import { Input } from '@/components/ui/input';

import CustomField from './custom-field';
import { getDescribedBy } from './field-ids';

type CustomDateFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  onBlur?: () => void;
  isDisabled?: boolean;
  min?: string;
  max?: string;
};

const CustomDateField = ({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
  onBlur,
  isDisabled,
  min,
  max,
}: CustomDateFieldProps) => (
  <CustomField id={id} label={label} error={error} hint={hint}>
    <Input
      id={id}
      name={id}
      type="date"
      min={min}
      max={max}
      value={value}
      placeholder={placeholder}
      disabled={isDisabled}
      aria-invalid={Boolean(error)}
      aria-describedby={getDescribedBy(id, error, hint)}
      className="min-h-12 rounded-xl px-3 md:text-base"
      onBlur={onBlur}
      onChange={(event) => onChange(event.target.value)}
    />
  </CustomField>
);

export default CustomDateField;
