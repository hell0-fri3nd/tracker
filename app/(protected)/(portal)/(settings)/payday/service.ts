import 'server-only';

import {
  createDefaultPayday,
  setPaydayOn,
  updateDefaultPayday,
} from '@/app/(protected)/(portal)/(finances)/income/interface';

import type { AddPayday, EditPayday, SwitchPayday } from './schemas';

export const paydayService = {
  // A default payday is a schedule, not one received income, so it has no received date
  edit: async (input: EditPayday): Promise<void> =>
    updateDefaultPayday({ ...input, receivedOn: null }),

  add: async (input: AddPayday): Promise<void> => createDefaultPayday(input),

  switch: async (input: SwitchPayday): Promise<void> => setPaydayOn(input),
};
