import 'server-only';

import { cache } from 'react';

import { createNeonAuth } from '@neon/auth/next/server';

import { env } from '@/lib/env';
import { SignedOutError } from '@/lib/errors';

export const auth = createNeonAuth({
  baseUrl: env.NEON_AUTH_BASE_URL,
  cookies: { secret: env.NEON_AUTH_COOKIE_SECRET },
});

export const getSessionUser = cache(async () => {
  const { data: session } = await auth.getSession();
  return session?.user ?? null;
});

export const requireUser = async (): Promise<string> => {
  const user = await getSessionUser();
  if (!user?.id) throw new SignedOutError();
  return user.id;
};
