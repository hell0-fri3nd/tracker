import 'server-only';

import type { Spending } from './comparison/schemas';
import { comparisonService } from './comparison/service';
import type { Forecast } from './forecast/schemas';
import { forecastService } from './forecast/service';

export type { Spending } from './comparison/schemas';

export type { Forecast } from './forecast/schemas';

export const getSpending = async (month: string): Promise<Spending> =>
  comparisonService.getSpending(month);

export const getForecast = async (): Promise<Forecast> => forecastService.get();
