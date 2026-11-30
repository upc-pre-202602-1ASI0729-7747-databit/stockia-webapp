import {Component, inject} from '@angular/core';
import {MatCardModule} from '@angular/material/card';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {TranslatePipe} from '@ngx-translate/core';
import {AnalyticsDashboardStore} from '../../../application/analytics-dashboard.store';
import {EARNINGS_PERIODS, EarningsPeriod} from '../../../domain/model/earnings.entity';
import {NotificationService} from '../../../../shared/application/notification.service';
import {MoneyPipe} from '../../../../shared/presentation/pipes/money.pipe';
import {LocalDatePipe} from '../../../../shared/presentation/pipes/local-date.pipe';

/**
 * Earnings of the restaurant (Administrator) by day, week or month: sales at menu price, ingredient
 * cost, gross profit and margin, the change against the previous period, the profit of each day and
 * the dishes that earn the most.
 * @author DataBit
 */
@Component({
  selector: 'app-earnings-card',
  imports: [MatCardModule, MatButtonToggleModule, MatProgressBarModule, TranslatePipe, MoneyPipe, LocalDatePipe],
  templateUrl: './earnings-card.html',
  styles: `mat-card-header { display: block; }
    .header { display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: center; width: 100%; }
    .figures { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); margin-top: 12px; }
    .figure { padding: 12px; border-radius: 10px; background: #f4f7f5; } .figure strong { display: block; font-size: 1.3rem; color: #14301f; }
    .main { background: #e8f5ee; } .up { color: #276b46; } .down { color: #b03224; }
    .chart { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(28px, 1fr); gap: 6px; align-items: end; height: 160px;
      margin: 16px 0 0; padding: 12px; border: 1px solid #e1e8e3; border-radius: 12px; overflow-x: auto; }
    .bar-column { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 4px; }
    .bar { width: 70%; min-height: 3px; background: linear-gradient(180deg, #3f9b6a, #1f4631); border-radius: 6px 6px 0 0; }
    .bar.negative { background: #b03224; } .label { font-size: 0.65rem; color: #55635c; white-space: nowrap; }
    .value { font-size: 0.7rem; font-weight: 700; color: #14301f; white-space: nowrap; }
    .dishes { padding-left: 18px; margin: 4px 0; } h3 { font-size: 0.95rem; margin: 16px 0 0; }`
})
export class EarningsCard {
  protected readonly store = inject(AnalyticsDashboardStore);
  private readonly notifications = inject(NotificationService);
  protected readonly periods = EARNINGS_PERIODS;

  protected select(period: EarningsPeriod): void {
    this.store.loadEarnings(period).catch(error => this.notifications.error(error, 'errors.load'));
  }

  /** Height of a bar in percent of the best day (losses show a small red bar). */
  protected height(profit: number, max: number): number {
    return Math.max(2, (Math.abs(profit) / max) * 100);
  }
}
