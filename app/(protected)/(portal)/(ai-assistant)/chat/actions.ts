'use server';

import type { ActionResult } from '@/lib/action-result';
import { AppError } from '@/lib/errors';

import { type AskResult, askSchema, readyProposalSchema } from './schemas';
import { chatService } from './service';

export const askKallen = async (formData: FormData): Promise<AskResult> => {
  const parsed = askSchema.safeParse({
    text: formData.get('text') ?? '',
    image: formData.get('image'),
    isScoldingOn: formData.get('isScoldingOn') ?? 'true',
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check your message, then send it again' };
  }

  try {
    return { ok: true, reply: await chatService.reply(parsed.data) };
  } catch (error) {
    if (error instanceof AppError) return { ok: false, error: error.message };
    console.error(error);
    return { ok: false, error: 'K.A.L.L.E.N did not answer. Send your message again.' };
  }
};

export const saveProposalNotWired = async (input: unknown): Promise<ActionResult> => {
  const parsed = readyProposalSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Add the missing details with Edit, then save' };

  return {
    ok: false,
    error: 'Saving from K.A.L.L.E.N is not ready yet. Add it from its budget page for now.',
  };
};
