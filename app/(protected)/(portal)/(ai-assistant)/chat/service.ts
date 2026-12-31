import 'server-only';

import { buildStubReply } from './lib/stub-reply';
import { type AskKallen, type KallenReply, kallenReplySchema } from './schemas';

export const chatService = {
  reply: async (input: AskKallen): Promise<KallenReply> =>
    kallenReplySchema.parse(buildStubReply(input)),
};
