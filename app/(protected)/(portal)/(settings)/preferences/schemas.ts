import { z } from 'zod';

import { homeLayoutSchema } from './home-layout/schemas';

export const preferenceSchema = z.object({
  homeLayout: homeLayoutSchema,
  isScoldingOn: z.boolean().default(true),
});

export type Preference = z.infer<typeof preferenceSchema>;
