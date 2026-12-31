import { formatPeso, formatWholePeso, multiplyPercent } from '@/lib/money';

import type { ReadyForecast } from '../schemas';

type CustomForecastStepsProps = {
  forecast: ReadyForecast;
};

const CustomForecastSteps = ({ forecast }: CustomForecastStepsProps) => {
  const { spent, billsDue, perDay, daysLeft, daysUsed, keepTo, expected } = forecast;
  const dayWord = daysLeft === 1 ? 'day' : 'days';
  const steps = [
    { label: 'Spent so far', amount: spent },
    { label: 'Bills still due', amount: billsDue },
    {
      label: `Everyday spending, ${formatWholePeso(perDay)} a day for ${daysLeft} ${dayWord}`,
      amount: multiplyPercent(perDay, daysLeft * 100),
    },
  ];

  return (
    <section aria-labelledby="forecast-steps" className="flex min-w-0 flex-col gap-2">
      <h2 id="forecast-steps" className="text-base font-medium">
        How it was computed
      </h2>
      <dl className="overflow-hidden rounded-2xl bg-card">
        {steps.map(({ label, amount }) => (
          <div
            key={label}
            className="flex min-h-14 items-center justify-between gap-4 border-b px-4 py-2 text-base"
          >
            <dt className="min-w-0 wrap-anywhere">{label}</dt>
            <dd className="shrink-0 tabular-nums">{formatPeso(amount)}</dd>
          </div>
        ))}
        <div className="flex min-h-14 items-center justify-between gap-4 px-4 py-2 text-base font-medium">
          <dt>Expected</dt>
          <dd className="shrink-0 tabular-nums">{formatPeso(expected)}</dd>
        </div>
      </dl>
      {keepTo ? (
        <p className="text-base">
          Keep to {formatWholePeso(keepTo)} a day and you finish within budget.
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground">
        An estimate from your last {daysUsed} days and your bills. It can be off.
      </p>
    </section>
  );
};

export default CustomForecastSteps;
