import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

/** Shown for an address that matches no page. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h1>Page not found</h1>
    <p>The address does not match any page.</p>
    <a class="button" [routerLink]="auth.homeUrl()">Go to my home page</a>
  `,
})
export class NotFoundComponent {
  protected readonly auth = inject(AuthService);
}
