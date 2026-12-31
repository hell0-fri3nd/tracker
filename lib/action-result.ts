export type ActionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export type Action = (input: unknown) => Promise<ActionResult>;

export const ACTION_ERROR_TOAST = 'action-error';

export const ACTION_OFFLINE_ERROR =
  'Your changes were not saved. Check your connection and try again.';

export const callAction = async (action: Action, input: unknown): Promise<ActionResult> => {
  try {
    return await action(input);
  } catch {
    return { ok: false, error: ACTION_OFFLINE_ERROR };
  }
};
