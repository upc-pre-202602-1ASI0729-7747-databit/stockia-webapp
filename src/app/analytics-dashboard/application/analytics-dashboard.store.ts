import {inject, Service, signal} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {AnalyticsDashboardApi} from '../infrastructure/analytics-dashboard-api';
import {DashboardSummary} from '../domain/model/dashboard-summary.entity';
import {Earnings, EarningsPeriod} from '../domain/model/earnings.entity';

/**
 * State of Analytics &amp; Dashboard: KPIs and the earnings by day, week or month (Administrator).
 * @author DataBit
 */
@Service()
export class AnalyticsDashboardStore {
  private readonly dashboardApi = inject(AnalyticsDashboardApi);
  private readonly summarySignal = signal<DashboardSummary | null>(null);
  private readonly earningsSignal = signal<Earnings | null>(null);
  private readonly earningsPeriodSignal = signal<EarningsPeriod>('WEEK');
  private readonly loadingSignal = signal<boolean>(false);
  private readonly loadingEarningsSignal = signal<boolean>(false);

  readonly summary = this.summarySignal.asReadonly();
  readonly earnings = this.earningsSignal.asReadonly();
  readonly earningsPeriod = this.earningsPeriodSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly loadingEarnings = this.loadingEarningsSignal.asReadonly();

  loadSummary(): Promise<void> {
    this.loadingSignal.set(true);
    return firstValueFrom(this.dashboardApi.getSummary()).then(summary => this.summarySignal.set(summary))
      .finally(() => this.loadingSignal.set(false));
  }

  /** Loads the earnings of the period (the last one chosen when none is given). */
  loadEarnings(period: EarningsPeriod = this.earningsPeriodSignal()): Promise<void> {
    this.earningsPeriodSignal.set(period);
    this.loadingEarningsSignal.set(true);
    return firstValueFrom(this.dashboardApi.getEarnings(period)).then(earnings => this.earningsSignal.set(earnings))
      .finally(() => this.loadingEarningsSignal.set(false));
  }
}
