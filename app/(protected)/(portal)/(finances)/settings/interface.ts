import 'server-only';

import type { Preference, Profile } from './schemas';
import { settingsService } from './service';

export type { HomeLayout, HomeSection, Preference, Profile } from './schemas';

export const getPreference = async (): Promise<Preference> => settingsService.getPreference();

export const getProfile = async (): Promise<Profile> => settingsService.getProfile();

export const resetPreference = (): void => settingsService.resetPreference();
