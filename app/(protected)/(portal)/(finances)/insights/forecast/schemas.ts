export type ForecastPoint = {
  x: number;
  label: string;
  actual: number | null;
  projected: number | null;
};

export type ReadyForecast = {
  status: 'ready';
  start: string;
  end: string;
  today: string;
  expected: string;
  budget: string;
  over: string | null;
  spent: string;
  billsDue: string;
  perDay: string;
  daysLeft: number;
  daysUsed: number;
  keepTo: string | null;
  points: ForecastPoint[];
};

export type Forecast = { status: 'too-little'; minimumDays: number } | ReadyForecast;
