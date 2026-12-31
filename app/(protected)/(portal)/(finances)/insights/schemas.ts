import { z } from 'zod';

export const insightViewSchema = z.object({
  view: z.enum(['spending', 'forecast']).catch('spending'),
});

export type InsightView = z.infer<typeof insightViewSchema>['view'];
