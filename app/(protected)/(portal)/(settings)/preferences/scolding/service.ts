import 'server-only';

import { preferenceStore } from '../sample';
import type { UpdateScolding } from './schemas';

export const scoldingService = {
  isOn: async (): Promise<boolean> => (await preferenceStore.read()).isScoldingOn,

  update: async ({ isScoldingOn }: UpdateScolding): Promise<void> =>
    preferenceStore.write((preference) => ({ ...preference, isScoldingOn })),
};
