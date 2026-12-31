import 'server-only';

import { preferenceStore } from '../sample';
import type { HomeLayout, UpdateHomeLayout } from './schemas';

export const homeLayoutService = {
  get: async (): Promise<HomeLayout> => (await preferenceStore.read()).homeLayout,

  update: async ({ homeLayout }: UpdateHomeLayout): Promise<void> =>
    preferenceStore.write((preference) => ({ ...preference, homeLayout })),

  reset: (): void => preferenceStore.reset(),
};
