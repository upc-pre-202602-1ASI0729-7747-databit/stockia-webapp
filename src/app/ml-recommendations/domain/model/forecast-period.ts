/** Horizon of a demand forecast: today, the next 7 days or the next 30 days. */
export type ForecastPeriod = 'DAY' | 'WEEK' | 'MONTH';

export const FORECAST_PERIODS: ForecastPeriod[] = ['DAY', 'WEEK', 'MONTH'];

/** Period of a forecast by the number of days it covers. */
export function forecastPeriodOf(days: number): ForecastPeriod {
  if (days <= 1) return 'DAY';
  return days <= 7 ? 'WEEK' : 'MONTH';
}
