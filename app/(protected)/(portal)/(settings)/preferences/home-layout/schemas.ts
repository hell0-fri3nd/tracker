import { z } from 'zod';

const homeSectionSchema = z.enum(['today', 'budgets', 'to_pay', 'latest']);

export type HomeSection = z.infer<typeof homeSectionSchema>;

export const homeLayoutSchema = z
  .array(z.object({ section: homeSectionSchema, isVisible: z.boolean() }))
  .length(homeSectionSchema.options.length)
  .refine((rows) => new Set(rows.map(({ section }) => section)).size === rows.length);

export type HomeLayout = z.infer<typeof homeLayoutSchema>;

export const DEFAULT_HOME_LAYOUT: HomeLayout = homeSectionSchema.options.map((section) => ({
  section,
  isVisible: true,
}));

export const updateHomeLayoutSchema = z.object({ homeLayout: homeLayoutSchema });

export type UpdateHomeLayout = z.infer<typeof updateHomeLayoutSchema>;
