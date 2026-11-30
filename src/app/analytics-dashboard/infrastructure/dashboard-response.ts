import {EarningsLine, EarningsPeriod, EarningsPoint} from '../domain/model/earnings.entity';

/** GET /dashboard/earnings?period=DAY|WEEK|MONTH */
export interface EarningsResource {
  period: EarningsPeriod;
  from: string;
  to: string;
  revenue: number;
  cost: number;
  profit: number;
  marginPercent: number;
  previousRevenue: number;
  previousProfit: number;
  profitChangePercent: number | null;
  portionsSold: number;
  estimatedPrices: boolean;
  series: EarningsPoint[];
  topDishes: EarningsLine[];
}
