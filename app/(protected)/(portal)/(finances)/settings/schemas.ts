import { z } from 'zod';

const homeSectionSchema = z.enum(['today', 'budgets', 'to_pay', 'latest']);

export type HomeSection = z.infer<typeof homeSectionSchema>;

const homeLayoutSchema = z
  .array(z.object({ section: homeSectionSchema, isVisible: z.boolean() }))
  .length(homeSectionSchema.options.length)
  .refine((rows) => new Set(rows.map(({ section }) => section)).size === rows.length);

export type HomeLayout = z.infer<typeof homeLayoutSchema>;

export const preferenceSchema = z.object({
  homeLayout: homeLayoutSchema,
});

export type Preference = z.infer<typeof preferenceSchema>;

export const updatePreferenceSchema = preferenceSchema.partial();

export type UpdatePreference = z.infer<typeof updatePreferenceSchema>;

export type Profile = { name: string; email: string };
