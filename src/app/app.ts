import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastOutletComponent } from './core/notifications/toast-outlet.component';
import { ConfirmDialogComponent } from './shared/ui/confirm-dialog.component';

/** The root component: every page renders inside the router outlet; toasts and the confirm dialog float above it. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastOutletComponent, ConfirmDialogComponent],
  template: `
    <router-outlet />
    <app-toast-outlet />
    <app-confirm-dialog />
  `,
})
export class App {}
