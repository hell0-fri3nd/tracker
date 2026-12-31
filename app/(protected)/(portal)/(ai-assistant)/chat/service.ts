import 'server-only';

import { isScoldingOn } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { requireUser } from '@/lib/session';

import { buildStubReply } from './lib/stub-reply';
import { type AskKallen, type KallenReply, kallenReplySchema } from './schemas';

export const chatService = {
  reply: async (input: AskKallen): Promise<KallenReply> => {
    await requireUser();
    const question = { ...input, isScoldingOn: await isScoldingOn() };
    return kallenReplySchema.parse(buildStubReply(question));
  },
};
