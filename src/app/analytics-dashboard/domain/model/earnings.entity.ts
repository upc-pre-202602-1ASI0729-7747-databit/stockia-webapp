/** Period of the earnings card: today, the last 7 days or the last 30 days. */
export type EarningsPeriod = 'DAY' | 'WEEK' | 'MONTH';

export const EARNINGS_PERIODS: EarningsPeriod[] = ['DAY', 'WEEK', 'MONTH'];

/** Earnings of one day of the period (soles). */
export interface EarningsPoint {
  date: string;
  revenue: number;
  cost: number;
  profit: number;
}

/** Earnings of one dish in the period (soles). */
export interface EarningsLine {
  dishName: string;
  portions: number;
  revenue: number;
  cost: number;
  profit: number;
}

/**
 * Earnings Calculator (C4): sales at menu price, cost of the ingredients sold and gross profit of the
 * period, compared with the previous period of the same length. All amounts in soles.
 * @author DataBit
 */
export class Earnings {
  constructor(
    readonly period: EarningsPeriod,
    readonly from: string,
    readonly to: string,
    readonly revenue: number,
    readonly cost: number,
    readonly profit: number,
    readonly marginPercent: number,
    readonly previousRevenue: number,
    readonly previousProfit: number,
    /** Null when the previous period had no profit to compare with. */
    readonly profitChangePercent: number | null,
    readonly portionsSold: number,
    /** True when a dish without menu price was valued with the target food cost (35%). */
    readonly estimatedPrices: boolean,
    readonly series: EarningsPoint[],
    readonly topDishes: EarningsLine[]
  ) {}

  /** "up", "down" or "same" against the previous period. */
  get trend(): 'up' | 'down' | 'same' {
    if (this.profitChangePercent === null || this.profitChangePercent === 0) return 'same';
    return this.profitChangePercent > 0 ? 'up' : 'down';
  }

  /** Largest daily profit, used to scale the bars. */
  get maxDailyProfit(): number {
    return Math.max(1, ...this.series.map(point => point.profit));
  }
}
