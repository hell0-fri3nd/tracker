import 'server-only';

import { z } from 'zod';

import { dayOfMonthSchema } from '@/lib/ledger';
import { createSampleStore } from '@/lib/sample-store';

export const offDaysStore = createSampleStore('payday-off-days', z.array(dayOfMonthSchema), []);
