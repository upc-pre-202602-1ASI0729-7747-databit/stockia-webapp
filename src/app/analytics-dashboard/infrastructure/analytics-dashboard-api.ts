import {inject, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import {catchError, map} from 'rxjs/operators';
import {BaseApi} from '../../shared/infrastructure/base-api';
import {ApiError} from '../../shared/infrastructure/api-error';
import {environment} from '../../../environments/environment';
import {DashboardSummary} from '../domain/model/dashboard-summary.entity';
import {Earnings, EarningsPeriod} from '../domain/model/earnings.entity';
import {EarningsAssembler} from './earnings-assembler';
import {EarningsResource} from './dashboard-response';

/**
 * Facade of the Analytics &amp; Dashboard API (read only: it composes the other bounded contexts).
 * @author DataBit
 */
@Service()
export class AnalyticsDashboardApi extends BaseApi {
  private readonly http = inject(HttpClient);
  private readonly endpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderDashboardEndpointPath}`;
  private readonly earningsAssembler = new EarningsAssembler();

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.endpointUrl}/summary`)
      .pipe(catchError(error => throwError(() => ApiError.from(error))));
  }

  /** Earnings of today (DAY), the last 7 days (WEEK) or the last 30 days (MONTH). */
  getEarnings(period: EarningsPeriod): Observable<Earnings> {
    return this.http.get<EarningsResource>(`${this.endpointUrl}/earnings`, {params: {period}}).pipe(
      map(resource => this.earningsAssembler.toEntityFromResource(resource)),
      catchError(error => throwError(() => ApiError.from(error))));
  }
}
