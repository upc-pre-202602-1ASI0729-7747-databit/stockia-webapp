import {computed, inject, Service, signal} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {SubscriptionPaymentsApi} from '../infrastructure/subscription-payments-api';
import {Plan} from '../domain/model/plan.entity';
import {PlanLimits} from '../domain/model/plan-limits.entity';
import {PaymentMethod, Subscription} from '../domain/model/subscription.entity';

/**
 * State of Subscription &amp; Payments: the plan catalog, the subscription of the restaurant and the
 * limits of its plan (read by the team, inventory and forecast views).
 * @author DataBit
 */
@Service()
export class SubscriptionPaymentsStore {
  private readonly subscriptionApi = inject(SubscriptionPaymentsApi);
  private readonly plansSignal = signal<Plan[]>([]);
  private readonly subscriptionSignal = signal<Subscription | null>(null);
  private readonly limitsSignal = signal<PlanLimits | null>(null);
  private readonly payingSignal = signal<boolean>(false);

  readonly plans = this.plansSignal.asReadonly();
  readonly subscription = this.subscriptionSignal.asReadonly();
  readonly limits = this.limitsSignal.asReadonly();
  readonly paying = this.payingSignal.asReadonly();
  readonly currentPlan = computed(() => this.plansSignal().find(plan => plan.id === this.subscriptionSignal()?.planId) ?? null);

  loadPlans(): Promise<void> {
    return firstValueFrom(this.subscriptionApi.getPlans()).then(plans => this.plansSignal.set(plans));
  }

  loadSubscription(): Promise<void> {
    return firstValueFrom(this.subscriptionApi.getCurrentSubscription()).then(subscription => this.subscriptionSignal.set(subscription));
  }

  /** Limits of the current plan; any member can read them. */
  loadLimits(): Promise<PlanLimits> {
    return firstValueFrom(this.subscriptionApi.getCurrentLimits()).then(limits => {
      this.limitsSignal.set(limits);
      return limits;
    });
  }

  /** Free plan or simulated PayPal checkout, then the plan is active for 30 days. */
  async changePlan(plan: Plan, paymentMethod: PaymentMethod): Promise<Subscription> {
    this.payingSignal.set(true);
    try {
      const subscription = await firstValueFrom(this.subscriptionApi.changePlan(plan.id, plan.isFree ? 'NONE' : paymentMethod));
      this.subscriptionSignal.set(subscription);
      await this.loadLimits();
      return subscription;
    } finally {
      this.payingSignal.set(false);
    }
  }

  /** Asks the API for a Stripe Checkout Session and returns the URL of the Stripe payment page. */
  async startStripeCheckout(plan: Plan): Promise<string> {
    this.payingSignal.set(true);
    try {
      return (await firstValueFrom(this.subscriptionApi.startStripeCheckout(plan.id))).url;
    } catch (error) {
      this.payingSignal.set(false);
      throw error;
    }
  }

  /** Back from Stripe: the API checks the session with Stripe and activates the paid plan. */
  async confirmStripeCheckout(sessionId: string): Promise<Subscription> {
    this.payingSignal.set(true);
    try {
      const subscription = await firstValueFrom(this.subscriptionApi.confirmStripeCheckout(sessionId));
      this.subscriptionSignal.set(subscription);
      await this.loadLimits();
      return subscription;
    } finally {
      this.payingSignal.set(false);
    }
  }
}
