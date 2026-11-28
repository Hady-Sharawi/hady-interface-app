import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastOutletComponent } from './core/notifications/toast-outlet.component';

/** The root component: every page renders inside the router outlet; toasts float above it. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastOutletComponent],
  template: `
    <router-outlet />
    <app-toast-outlet />
  `,
})
export class App {}
