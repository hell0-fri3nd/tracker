import { z } from 'zod';

export const updateScoldingSchema = z.object({ isScoldingOn: z.boolean() });

export type UpdateScolding = z.infer<typeof updateScoldingSchema>;
