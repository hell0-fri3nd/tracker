'use client';

import { FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';

import { getDescribedBy, getErrorId, getHintId } from './field-ids';

type CustomSwitchFieldProps = {
  id: string;
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  error?: string;
  hint?: string;
  isDisabled?: boolean;
};

const CustomSwitchField = ({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  isDisabled,
}: CustomSwitchFieldProps) => (
  <div className="flex flex-col gap-1">
    <FieldLabel
      htmlFor={id}
      className="-mx-2 flex min-h-12 w-auto cursor-pointer items-center justify-between gap-4 self-stretch rounded-xl px-2 text-base font-normal has-data-checked:bg-transparent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
    >
      {label}
      <Switch
        id={id}
        checked={value}
        disabled={isDisabled}
        aria-invalid={Boolean(error)}
        aria-describedby={getDescribedBy(id, error, hint)}
        onCheckedChange={(isChecked) => onChange(isChecked)}
      />
    </FieldLabel>
    {hint ? <FieldDescription id={getHintId(id)}>{hint}</FieldDescription> : null}
    <FieldError id={getErrorId(id)}>{error}</FieldError>
  </div>
);

export default CustomSwitchField;
