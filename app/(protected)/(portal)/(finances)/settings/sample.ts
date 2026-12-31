import 'server-only';

import { createSampleStore } from '@/lib/sample-store';

import { type Preference, preferenceSchema, type Profile } from './schemas';

export const DEFAULT_PREFERENCE: Preference = {
  homeLayout: [
    { section: 'today', isVisible: true },
    { section: 'budgets', isVisible: true },
    { section: 'to_pay', isVisible: true },
    { section: 'latest', isVisible: true },
  ],
};

export const SAMPLE_PROFILE: Profile = { name: 'Sample User', email: 'sample@example.com' };

export const preferenceStore = createSampleStore(
  'preferences',
  preferenceSchema,
  DEFAULT_PREFERENCE,
);
