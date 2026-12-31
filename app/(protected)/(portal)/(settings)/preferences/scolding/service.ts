import 'server-only';

import { preferenceService } from '../service';
import type { UpdateScolding } from './schemas';

export const scoldingService = {
  isOn: async (): Promise<boolean> => (await preferenceService.get()).isScoldingOn,

  update: async ({ isScoldingOn }: UpdateScolding): Promise<void> =>
    preferenceService.updateScolding(isScoldingOn),
};
