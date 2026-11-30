import {Component, computed, inject, input, OnInit, signal} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {MatCardModule} from '@angular/material/card';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {TranslatePipe} from '@ngx-translate/core';
import {SubscriptionPaymentsStore} from '../../../application/subscription-payments.store';
import {Plan} from '../../../domain/model/plan.entity';
import {NotificationService} from '../../../../shared/application/notification.service';
import {MoneyPipe} from '../../../../shared/presentation/pipes/money.pipe';
import {LocalDatePipe} from '../../../../shared/presentation/pipes/local-date.pipe';

/** "Profesional" → "profesional", "IoT Completo" → "iot-completo" (same slugs as the landing page). */
export function planSlug(name: string): string {
  return name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim().replace(/\s+/g, '-');
}

/**
 * Upgrade plan (Administrator): plan catalog, Stripe Checkout (test mode) and simulated PayPal. Stripe
 * sends the administrator back here with ?checkout=success&session_id=… and the plan is confirmed.
 * @author DataBit
 */
@Component({
  selector: 'app-plans-page',
  imports: [MatCardModule, MatButtonModule, MatIconModule, TranslatePipe, MoneyPipe, LocalDatePipe],
  templateUrl: './plans-page.html',
  styles: `.plans { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
  .plan { position: relative; } .plan.highlighted { border: 2px solid #b84a1a; } .plan.suggested { box-shadow: 0 0 0 3px #e2672d; }
  .badge { position: absolute; top: 12px; right: 12px; } .price { font-size: 2rem; font-weight: 700; color: #14301f; margin: 8px 0; }
  .price small { font-size: 0.9rem; font-weight: 400; color: #55635c; }
  ul { padding: 0; list-style: none; display: grid; gap: 6px; } li { display: flex; gap: 6px; align-items: center; }
  li mat-icon { color: #276b46; font-size: 18px; width: 18px; height: 18px; }
  .pay { display: flex; flex-direction: column; gap: 8px; }`
})
export class PlansPage implements OnInit {
  protected readonly store = inject(SubscriptionPaymentsStore);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  /** ?plan=profesional when the administrator chose a plan on the landing page (query parameter binding). */
  readonly plan = input<string>();
  /** Plan and method being paid, so only that button shows "Processing…". */
  protected readonly processing = signal<string | null>(null);
  protected readonly suggestedPlanId = computed(() => this.store.plans().find(candidate => planSlug(candidate.name) === this.plan())?.id ?? null);

  ngOnInit(): void {
    this.store.loadPlans().then(() => this.store.loadSubscription())
      .then(() => this.handleCheckoutReturn())
      .catch(error => this.notifications.error(error, 'errors.load'));
  }

  protected isCurrent(plan: Plan): boolean {
    return this.store.subscription()?.planId === plan.id;
  }

  /** Stripe Checkout: the API opens the session and the browser goes to the Stripe payment page. */
  protected async payWithStripe(plan: Plan): Promise<void> {
    this.processing.set(`${plan.id}-STRIPE`);
    try {
      const url = await this.store.startStripeCheckout(plan);
      window.location.assign(url);
    } catch (error) {
      this.processing.set(null);
      this.notifications.error(error);
    }
  }

  /** Free plan or simulated PayPal. */
  protected async choose(plan: Plan, method: 'NONE' | 'PAYPAL'): Promise<void> {
    this.processing.set(`${plan.id}-${method}`);
    try {
      await this.store.changePlan(plan, method);
      this.notifications.success('plans.activated', {plan: plan.name});
    } catch (error) {
      this.notifications.error(error);
    } finally {
      this.processing.set(null);
    }
  }

  private async handleCheckoutReturn(): Promise<void> {
    const query = this.route.snapshot.queryParamMap;
    const checkout = query.get('checkout');
    const sessionId = query.get('session_id');
    if (!checkout) return;
    try {
      if (checkout === 'success' && sessionId) {
        const subscription = await this.store.confirmStripeCheckout(sessionId);
        const plan = this.store.plans().find(candidate => candidate.id === subscription.planId);
        this.notifications.success('plans.activated', {plan: plan?.name ?? ''});
      } else if (checkout === 'cancelled') {
        this.notifications.error(null, 'plans.checkout-cancelled');
      }
    } catch (error) {
      this.notifications.error(error, 'plans.checkout-failed');
    } finally {
      await this.router.navigate([], {queryParams: {}, replaceUrl: true});
    }
  }
}
