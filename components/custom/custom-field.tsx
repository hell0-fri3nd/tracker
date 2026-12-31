import type { ReactNode } from 'react';

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';

import { getErrorId, getHintId } from './field-ids';

type CustomFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

const CustomField = ({ id, label, error, hint, children }: CustomFieldProps) => (
  <Field data-invalid={error ? true : undefined}>
    <FieldLabel htmlFor={id} className="text-base text-foreground">
      {label}
    </FieldLabel>
    {children}
    {hint ? <FieldDescription id={getHintId(id)}>{hint}</FieldDescription> : null}
    <FieldError id={getErrorId(id)}>{error}</FieldError>
  </Field>
);

export default CustomField;
