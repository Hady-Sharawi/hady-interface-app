import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

/** Shown when the role may not open a page (roleGuard). */
@Component({
  selector: 'app-forbidden',
  imports: [RouterLink],
  template: `
    <h1>You do not have access to this page</h1>
    <p>Your role cannot open this page. If you think you need it, ask HR.</p>
    <a class="button" [routerLink]="auth.homeUrl()">Go to my home page</a>
  `,
})
export class ForbiddenComponent {
  protected readonly auth = inject(AuthService);
}
