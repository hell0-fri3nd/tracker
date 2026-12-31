import 'server-only';

import { revalidatePath } from 'next/cache';

import type { z } from 'zod';

import type { ActionResult } from './action-result';
import { AppError } from './errors';
import { getFieldErrors } from './form';

export const runAction = async <T extends z.ZodType>(
  schema: T,
  input: unknown,
  write: (data: z.output<T>) => Promise<void>,
): Promise<ActionResult> => {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: 'Check the highlighted fields',
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  try {
    await write(parsed.data);
  } catch (error) {
    if (error instanceof AppError) {
      return { ok: false, error: error.message, fieldErrors: error.fieldErrors };
    }
    console.error(error);
    return { ok: false, error: 'Your changes were not saved. Try again.' };
  }

  revalidatePath('/', 'layout');
  return { ok: true };
};
