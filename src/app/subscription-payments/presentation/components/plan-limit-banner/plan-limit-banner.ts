import {Component, inject, input} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {TranslatePipe} from '@ngx-translate/core';
import {IamStore} from '../../../../iam/application/iam.store';

/**
 * Notice shown when the current plan limits a feature (users, supplies or the AI forecast). The
 * Administrator gets a link to upgrade; other members are asked to talk to the Administrator.
 * @author DataBit
 */
@Component({
  selector: 'app-plan-limit-banner',
  imports: [RouterLink, MatButtonModule, MatIconModule, TranslatePipe],
  template: `
    <div class="banner" role="status">
      <mat-icon aria-hidden="true">workspace_premium</mat-icon>
      <p>{{ message() | translate: params() }}</p>
      @if (iamStore.isAdmin()) {
        <a mat-stroked-button routerLink="/app/settings/plans">{{ 'plans.upgrade' | translate }}</a>
      } @else {
        <span class="muted">{{ 'plans.ask-admin' | translate }}</span>
      }
    </div>`,
  styles: `.banner { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px;
    background: var(--color-warning-bg); color: var(--color-warning); } .banner p { flex: 1 1 240px; margin: 0; font-weight: 500; }`
})
export class PlanLimitBanner {
  protected readonly iamStore = inject(IamStore);
  /** Translation key of the message. */
  readonly message = input.required<string>();
  readonly params = input<Record<string, unknown>>({});
}
