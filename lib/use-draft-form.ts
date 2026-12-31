import { type SubmitEvent, useState, useTransition } from 'react';

import { toast } from 'sonner';
import type { z } from 'zod';

import { type Action, ACTION_ERROR_TOAST, callAction } from './action-result';
import { focusFirstInvalid, getFieldErrors } from './form';

type UseDraftFormOptions<Draft extends object> = {
  initial: Draft;
  schema: z.ZodType;
  action: Action;
  onSaved: (draft: Draft) => void;
};

type DraftForm<Draft extends object> = {
  draft: Draft;
  change: (changes: Partial<Draft>) => void;
  errors: Record<string, string>;
  isPending: boolean;
  handleSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
};

export const useDraftForm = <Draft extends object>({
  initial,
  schema,
  action,
  onSaved,
}: UseDraftFormOptions<Draft>): DraftForm<Draft> => {
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  const validate = (nextDraft: Draft): Record<string, string> => {
    const parsed = schema.safeParse(nextDraft);
    return parsed.success ? {} : getFieldErrors(parsed.error);
  };

  const change = (changes: Partial<Draft>) => {
    const nextDraft = { ...draft, ...changes };
    setDraft(nextDraft);
    if (Object.keys(errors).length > 0) setErrors(validate(nextDraft));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isPending) return;

    const form = event.currentTarget;
    const nextErrors = validate(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalid(form);
      return;
    }

    startTransition(async () => {
      const result = await callAction(action, draft);
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error, { id: ACTION_ERROR_TOAST, duration: Infinity });
        focusFirstInvalid(form);
        return;
      }
      toast.dismiss(ACTION_ERROR_TOAST);
      onSaved(draft);
    });
  };

  return { draft, change, errors, isPending, handleSubmit };
};
