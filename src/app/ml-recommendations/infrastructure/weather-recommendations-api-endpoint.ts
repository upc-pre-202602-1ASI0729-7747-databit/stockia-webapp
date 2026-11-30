import {HttpClient} from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import {catchError, map} from 'rxjs/operators';
import {environment} from '../../../environments/environment';
import {ApiError} from '../../shared/infrastructure/api-error';
import {TodayWeather} from '../domain/model/today-weather.entity';
import {TodayWeatherResource} from './demand-forecasts-response';

/**
 * Endpoint /weather-recommendations: today's weather and what to prepare (computed by the API).
 * @author DataBit
 */
export class WeatherRecommendationsApiEndpoint {
  private readonly endpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderWeatherRecommendationsEndpointPath}`;

  constructor(private readonly http: HttpClient) {}

  getToday(): Observable<TodayWeather> {
    return this.http.get<TodayWeatherResource>(`${this.endpointUrl}/today`).pipe(
      map(resource => new TodayWeather(resource.date, resource.condition, Number(resource.tempMaxC), Number(resource.usualTempMaxC),
        Number(resource.precipitationMm), resource.weatherSource, resource.method, resource.recommendations)),
      catchError(error => throwError(() => ApiError.from(error))));
  }
}
