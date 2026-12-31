import 'server-only';

import { preferenceStore, SAMPLE_PROFILE } from './sample';
import type { Preference, Profile, UpdatePreference } from './schemas';

export const settingsService = {
  getPreference: async (): Promise<Preference> => preferenceStore.read(),

  getProfile: async (): Promise<Profile> => SAMPLE_PROFILE,

  updatePreference: async (changes: UpdatePreference): Promise<void> =>
    preferenceStore.write((preference) => ({ ...preference, ...changes })),

  resetPreference: (): void => preferenceStore.reset(),
};
