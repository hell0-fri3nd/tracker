import 'server-only';

import {
  createDefaultPayday,
  setPaydayOn,
  updateDefaultPayday,
} from '@/app/(protected)/(portal)/(finances)/income/interface';

import type { AddPayday, EditPayday, SwitchPayday } from './schemas';

export const paydayService = {
  edit: async (input: EditPayday): Promise<void> => updateDefaultPayday(input),

  add: async (input: AddPayday): Promise<void> => createDefaultPayday(input),

  switch: async (input: SwitchPayday): Promise<void> => setPaydayOn(input),
};
