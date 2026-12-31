import { type SubmitEvent, useState } from 'react';

import type { z } from 'zod';

import { focusFirstInvalid, getFieldErrors } from './form';

type UseStepFormOptions = {
  schema: z.ZodType;
  value: unknown;
  serverErrors?: Record<string, string>;
  onComplete: () => void;
};

type StepForm = {
  errors: Record<string, string>;
  handleSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
};

export const useStepForm = ({
  schema,
  value,
  serverErrors = {},
  onComplete,
}: UseStepFormOptions): StepForm => {
  const [isChecked, setIsChecked] = useState(false);
  const parsed = schema.safeParse(value);
  const ownErrors = isChecked && !parsed.success ? getFieldErrors(parsed.error) : {};
  const errors = { ...serverErrors, ...ownErrors };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsChecked(true);
    if (parsed.success) {
      onComplete();
      return;
    }
    focusFirstInvalid(event.currentTarget);
  };

  return { errors, handleSubmit };
};
