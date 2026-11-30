import {Earnings} from '../domain/model/earnings.entity';
import {EarningsResource} from './dashboard-response';

/**
 * Translates the earnings answered by the API (BigDecimal amounts may come as numbers or text).
 * @author DataBit
 */
export class EarningsAssembler {
  toEntityFromResource(resource: EarningsResource): Earnings {
    return new Earnings(resource.period, resource.from, resource.to, Number(resource.revenue), Number(resource.cost), Number(resource.profit),
      Number(resource.marginPercent), Number(resource.previousRevenue), Number(resource.previousProfit),
      resource.profitChangePercent === null ? null : Number(resource.profitChangePercent), resource.portionsSold, resource.estimatedPrices,
      resource.series.map(point => ({date: point.date, revenue: Number(point.revenue), cost: Number(point.cost), profit: Number(point.profit)})),
      resource.topDishes.map(line => ({dishName: line.dishName, portions: line.portions, revenue: Number(line.revenue), cost: Number(line.cost),
        profit: Number(line.profit)})));
  }
}
