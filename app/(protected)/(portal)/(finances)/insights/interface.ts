import 'server-only';

import type { Spending } from './comparison/schemas';
import { comparisonService } from './comparison/service';

export type { Spending } from './comparison/schemas';

export const getSpending = async (month: string): Promise<Spending> =>
  comparisonService.getSpending(month);
