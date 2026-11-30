import {Component, computed, input} from '@angular/core';
import {MatCardModule} from '@angular/material/card';
import {MatIconModule} from '@angular/material/icon';
import {TranslatePipe} from '@ngx-translate/core';
import {TodayWeather, WeatherAction} from '../../../domain/model/today-weather.entity';
import {LocalDatePipe} from '../../../../shared/presentation/pipes/local-date.pipe';

const WEATHER_KEYS = {SUNNY: 'sunny', CLOUDY: 'cloudy', DRIZZLE: 'drizzle', RAIN: 'rain'} as const;
const ACTION_ICONS: Record<WeatherAction, string> = {PREPARE_MORE: 'trending_up', PREPARE_LESS: 'trending_down', KEEP: 'trending_flat'};

/**
 * Weather of today and what to prepare: each dish with its expected portions against a usual day of the
 * month, the reason and the supplies to check (Weather Recommendation Engine of the API).
 * @author DataBit
 */
@Component({
  selector: 'app-weather-today-card',
  imports: [MatCardModule, MatIconModule, TranslatePipe, LocalDatePipe],
  template: `
    <mat-card appearance="outlined">
      <mat-card-header>
        <mat-icon mat-card-avatar aria-hidden="true">{{ icon() }}</mat-icon>
        <mat-card-title>{{ 'weather.title' | translate }}</mat-card-title>
        <mat-card-subtitle>{{ weather().date | localDate }} · {{ 'forecast.weather.' + weatherKey() | translate }} ·
          {{ 'weather.temperature' | translate: {temp: weather().tempMaxC, usual: weather().usualTempMaxC, rain: weather().precipitationMm} }}</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <p class="muted">{{ 'forecast.weather-source.' + weather().weatherSource | translate }} ·
          {{ (weather().method === 'MACHINE_LEARNING' ? 'weather.method-ml' : 'weather.method-baseline') | translate }}</p>
        @if (weather().actionable.length === 0) { <p>{{ 'weather.no-change' | translate }}</p> }
        <ul class="items" [attr.aria-label]="'weather.list-label' | translate">
          @for (item of weather().recommendations; track item.dishName) {
            <li [class]="'item ' + item.action">
              <mat-icon aria-hidden="true">{{ actionIcons[item.action] }}</mat-icon>
              <div>
                <strong>{{ 'weather.action.' + item.action | translate: {dish: item.dishName, units: item.expectedUnits} }}</strong>
                @if (item.action !== 'KEEP') { <span class="change">{{ item.changePercent > 0 ? '+' : '' }}{{ item.changePercent }}%</span> }
                <p class="muted">{{ 'weather.reason.' + item.reason | translate: {usual: item.usualUnits} }}</p>
                @if (item.suppliesToCheck.length) {
                  <p class="check">{{ 'weather.check-supplies' | translate: {supplies: item.suppliesToCheck.join(', ')} }}</p>
                }
              </div>
            </li>
          }
        </ul>
      </mat-card-content>
    </mat-card>`,
  styles: `.items { list-style: none; padding: 0; margin: 8px 0 0; display: grid; gap: 10px; }
    .item { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border-radius: 10px; background: #f4f7f5; }
    .item p { margin: 2px 0 0; } .PREPARE_MORE { background: #e8f5ee; } .PREPARE_MORE mat-icon { color: #276b46; }
    .PREPARE_LESS { background: #fdf4f3; } .PREPARE_LESS mat-icon { color: #b03224; } .KEEP mat-icon { color: #55635c; }
    .change { margin-left: 8px; font-weight: 700; } .check { color: #8a5a00; font-size: 0.85rem; }`
})
export class WeatherTodayCard {
  readonly weather = input.required<TodayWeather>();
  protected readonly actionIcons = ACTION_ICONS;
  protected readonly weatherKey = computed(() => WEATHER_KEYS[this.weather().condition]);
  protected readonly icon = computed(() => ({SUNNY: 'wb_sunny', CLOUDY: 'cloud', DRIZZLE: 'grain', RAIN: 'water_drop'})[this.weather().condition]);
}
