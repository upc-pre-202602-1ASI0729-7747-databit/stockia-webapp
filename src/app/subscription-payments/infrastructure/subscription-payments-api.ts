import {inject, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable, throwError} from 'rxjs';
import {catchError, map} from 'rxjs/operators';
import {BaseApi} from '../../shared/infrastructure/base-api';
import {ApiError} from '../../shared/infrastructure/api-error';
import {environment} from '../../../environments/environment';
import {Plan} from '../domain/model/plan.entity';
import {PlanLimits} from '../domain/model/plan-limits.entity';
import {PaymentMethod, Subscription} from '../domain/model/subscription.entity';
import {PlansApiEndpoint} from './plans-api-endpoint';
import {PlanLimitsResource, StripeCheckoutResource, SubscriptionResource} from './subscription-payments-response';

/**
 * Facade of the Subscription &amp; Payments API: catalog, current subscription and its limits, Stripe
 * Checkout and the simulated PayPal checkout.
 * @author DataBit
 */
@Service()
export class SubscriptionPaymentsApi extends BaseApi {
  private readonly http = inject(HttpClient);
  private readonly plansEndpoint = new PlansApiEndpoint(this.http);
  private readonly subscriptionsUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderSubscriptionsEndpointPath}`;

  getPlans(): Observable<Plan[]> {
    return this.plansEndpoint.getAll();
  }

  getCurrentSubscription(): Observable<Subscription> {
    return this.http.get<SubscriptionResource>(`${this.subscriptionsUrl}/current`).pipe(map(SubscriptionPaymentsApi.toEntity),
      catchError(error => throwError(() => ApiError.from(error))));
  }

  getCurrentLimits(): Observable<PlanLimits> {
    return this.http.get<PlanLimitsResource>(`${this.subscriptionsUrl}/current/limits`).pipe(
      map(resource => new PlanLimits(resource.planName, resource.maxUsers, resource.maxSupplies, resource.demandForecast, resource.iotSensors)),
      catchError(error => throwError(() => ApiError.from(error))));
  }

  changePlan(planId: number, paymentMethod: PaymentMethod): Observable<Subscription> {
    return this.http.post<SubscriptionResource>(this.subscriptionsUrl, {planId, paymentMethod}).pipe(map(SubscriptionPaymentsApi.toEntity),
      catchError(error => throwError(() => ApiError.from(error))));
  }

  /** Opens a Stripe Checkout Session; answers the URL of the Stripe payment page. */
  startStripeCheckout(planId: number): Observable<StripeCheckoutResource> {
    return this.http.post<StripeCheckoutResource>(`${this.subscriptionsUrl}/stripe-checkout`, {planId})
      .pipe(catchError(error => throwError(() => ApiError.from(error))));
  }

  /** Activates the plan of the Checkout Session that Stripe sent back in session_id. */
  confirmStripeCheckout(sessionId: string): Observable<Subscription> {
    return this.http.post<SubscriptionResource>(`${this.subscriptionsUrl}/stripe-checkout/${encodeURIComponent(sessionId)}/confirmation`, {})
      .pipe(map(SubscriptionPaymentsApi.toEntity), catchError(error => throwError(() => ApiError.from(error))));
  }

  private static toEntity(resource: SubscriptionResource): Subscription {
    return new Subscription(resource.id, resource.planId, resource.status, resource.renewalDate, resource.paymentMethod);
  }
}
