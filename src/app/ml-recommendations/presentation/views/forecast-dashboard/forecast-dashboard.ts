import {Component, computed, inject, OnInit, signal} from '@angular/core';
import {MatCardModule} from '@angular/material/card';
import {MatButtonModule} from '@angular/material/button';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {MatExpansionModule} from '@angular/material/expansion';
import {TranslatePipe} from '@ngx-translate/core';
import {MlRecommendationsStore} from '../../../application/ml-recommendations.store';
import {FORECAST_PERIODS, ForecastPeriod, forecastPeriodOf} from '../../../domain/model/forecast-period';
import {ForecastChart} from '../../components/forecast-chart/forecast-chart';
import {WeatherTodayCard} from '../../components/weather-today-card/weather-today-card';
import {NotificationService} from '../../../../shared/application/notification.service';
import {LocalDatePipe} from '../../../../shared/presentation/pipes/local-date.pipe';
import {SubscriptionPaymentsStore} from '../../../../subscription-payments/application/subscription-payments.store';
import {PlanLimitBanner} from '../../../../subscription-payments/presentation/components/plan-limit-banner/plan-limit-banner';

/**
 * Demand forecast (Demand Prediction View): units per dish for today, the next 7 days or the next 30
 * days, predicted by the ML model of the API with the sales history, the Peruvian calendar and the
 * Open-Meteo weather, plus the weather recommendations of today. Profesional and IoT Completo plans.
 * @author DataBit
 */
@Component({
  selector: 'app-forecast-dashboard',
  imports: [MatCardModule, MatButtonModule, MatButtonToggleModule, MatIconModule, MatProgressBarModule, MatExpansionModule, TranslatePipe,
    ForecastChart, WeatherTodayCard, LocalDatePipe, PlanLimitBanner],
  templateUrl: './forecast-dashboard.html',
  styles: `.summary { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
    .value { font-size: 1.4rem; font-weight: 700; color: #14301f; margin: 4px 0 0; }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
    .dishes { display: grid; grid-template-columns: 1fr auto; gap: 4px 16px; margin: 0; } dd { margin: 0; font-weight: 500; }`
})
export class ForecastDashboard implements OnInit {
  protected readonly store = inject(MlRecommendationsStore);
  protected readonly subscriptionStore = inject(SubscriptionPaymentsStore);
  private readonly notifications = inject(NotificationService);
  protected readonly periods = FORECAST_PERIODS;
  protected readonly period = signal<ForecastPeriod>('WEEK');
  /** False on the Esencial plan: the forecast and the weather recommendations are not included. */
  protected readonly allowed = computed(() => this.subscriptionStore.limits()?.demandForecast ?? true);
  protected readonly weatherKey = computed(() => {
    const condition = this.store.forecast()?.weatherCondition ?? 'SUNNY';
    return `forecast.weather.${({SUNNY: 'sunny', CLOUDY: 'cloudy', DRIZZLE: 'drizzle', RAIN: 'rain'})[condition]}`;
  });

  ngOnInit(): void {
    this.store.loadLatestForecast()
      .then(() => {
        const forecast = this.store.forecast();
        if (forecast) this.period.set(forecastPeriodOf(forecast.days.length));
      })
      .catch(error => this.notifications.error(error, 'errors.load'));
    this.subscriptionStore.loadLimits()
      .then(limits => (limits.demandForecast ? this.store.loadTodayWeather() : undefined))
      .catch(() => undefined);
  }

  protected async generate(): Promise<void> {
    try {
      await this.store.generateForecast(this.period());
      this.notifications.success('forecast.generated');
    } catch (error) {
      this.notifications.error(error, 'forecast.errors.no-dishes');
    }
  }
}
