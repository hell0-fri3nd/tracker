import 'server-only';

import type { Spending } from './schemas';
import { insightService } from './service';

export type { Spending } from './schemas';

export const getSpending = async (month: string): Promise<Spending> =>
  insightService.getSpending(month);
