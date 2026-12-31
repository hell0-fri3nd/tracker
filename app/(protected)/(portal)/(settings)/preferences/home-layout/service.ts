import 'server-only';

import { preferenceService } from '../service';
import type { HomeLayout, UpdateHomeLayout } from './schemas';

export const homeLayoutService = {
  get: async (): Promise<HomeLayout> => (await preferenceService.get()).homeLayout,

  update: async ({ homeLayout }: UpdateHomeLayout): Promise<void> =>
    preferenceService.updateHomeLayout(homeLayout),
};
