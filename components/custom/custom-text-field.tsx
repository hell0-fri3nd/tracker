'use client';

import { Input } from '@/components/ui/input';

import CustomField from './custom-field';
import { getDescribedBy } from './field-ids';

type CustomTextFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  onBlur?: () => void;
  isDisabled?: boolean;
  type?: 'text' | 'search';
  inputMode?: 'text' | 'numeric' | 'decimal';
  autoComplete?: string;
  maxLength?: number;
  hasAutoFocus?: boolean;
};

const CustomTextField = ({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
  onBlur,
  isDisabled,
  type = 'text',
  inputMode,
  autoComplete = 'off',
  maxLength,
  hasAutoFocus = false,
}: CustomTextFieldProps) => (
  <CustomField id={id} label={label} error={error} hint={hint}>
    <Input
      id={id}
      name={id}
      type={type}
      inputMode={inputMode}
      autoComplete={autoComplete}
      maxLength={maxLength}
      autoFocus={hasAutoFocus}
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

export default CustomTextField;
