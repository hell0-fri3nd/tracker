import 'server-only';

import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.url(),
  NEON_AUTH_BASE_URL: z.url(),
  NEON_AUTH_COOKIE_SECRET: z.string().min(32),
});

export const env = envSchema.parse(process.env);
