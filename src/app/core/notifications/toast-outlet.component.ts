import { Component, inject } from '@angular/core';
import { NotificationService } from './notification.service';

/**
 * Shows the notifications in the corner. The region is a live region, so screen readers announce
 * new messages without moving the focus.
 */
@Component({
  selector: 'app-toast-outlet',
  template: `
    <div class="toasts" aria-live="polite" aria-relevant="additions">
      @for (toast of notifications.notifications(); track toast.id) {
        <div class="alert toast" [class.error]="toast.kind === 'error'" [class.success]="toast.kind === 'success'"
             [attr.role]="toast.kind === 'error' ? 'alert' : 'status'">
          <span>{{ toast.message }}</span>
          <button type="button" class="close" (click)="notifications.dismiss(toast.id)" aria-label="Dismiss message">×</button>
        </div>
      }
    </div>
  `,
  styles: `
    .toasts {
      position: fixed;
      right: 1rem;
      bottom: 1rem;
      z-index: 10;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: min(420px, calc(100vw - 2rem));
    }
    .toast {
      display: flex;
      gap: 0.75rem;
      align-items: flex-start;
      justify-content: space-between;
      margin: 0;
      box-shadow: 0 4px 12px rgb(0 0 0 / 12%);
    }
    .close {
      border: 0;
      background: transparent;
      font-size: 1.25rem;
      line-height: 1;
      cursor: pointer;
      color: inherit;
    }
  `,
})
export class ToastOutletComponent {
  protected readonly notifications = inject(NotificationService);
}
