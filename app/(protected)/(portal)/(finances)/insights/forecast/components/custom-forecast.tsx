import { ChartLine } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLead from '@/components/custom/custom-lead';
import { formatDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';

import type { Forecast } from '../schemas';
import CustomForecastPlot from './custom-forecast-plot';
import CustomForecastSteps from './custom-forecast-steps';

type CustomForecastProps = {
  forecast: Forecast;
};

const CustomForecast = ({ forecast }: CustomForecastProps) => {
  if (forecast.status === 'too-little') {
    return (
      <CustomEmptyState
        icon={<ChartLine />}
        title="Not enough expenses yet"
        hint="Add expenses for a few more days to see a forecast."
      />
    );
  }

  const { expected, end, over, budget } = forecast;

  return (
    <div className="grid grid-cols-1 gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-8">
      <section aria-label="Forecast" className="flex min-w-0 flex-col gap-3 lg:min-h-0">
        <CustomLead value={formatPeso(expected)} words={`expected by ${formatDay(end)}`}>
          {over ? (
            <p className="text-warning tabular-nums">{formatPeso(over)} over budget</p>
          ) : (
            <p className="text-muted-foreground tabular-nums">
              Within your budget of {formatPeso(budget)}
            </p>
          )}
        </CustomLead>
        <CustomForecastPlot forecast={forecast} />
      </section>
      <CustomForecastSteps forecast={forecast} />
    </div>
  );
};

export default CustomForecast;
