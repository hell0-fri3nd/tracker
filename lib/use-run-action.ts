import { useTransition } from 'react';

import { toast } from 'sonner';

import { type Action, ACTION_ERROR_TOAST, callAction } from './action-result';

type RunAction = {
  isPending: boolean;
  run: (action: Action, input: unknown, onSaved: () => void) => void;
};

export const useRunAction = (): RunAction => {
  const [isPending, startTransition] = useTransition();

  const run = (action: Action, input: unknown, onSaved: () => void) => {
    startTransition(async () => {
      const result = await callAction(action, input);
      if (!result.ok) {
        toast.error(result.error, { id: ACTION_ERROR_TOAST, duration: Infinity });
        return;
      }
      toast.dismiss(ACTION_ERROR_TOAST);
      onSaved();
    });
  };

  return { isPending, run };
};
