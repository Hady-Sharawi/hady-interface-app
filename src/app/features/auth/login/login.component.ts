import { Component, inject, input, signal } from '@angular/core';
import { form, maxLength, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { safeReturnUrl } from '../../../core/auth/return-url';
import { FORM_IMPORTS } from '../../../shared/forms/form-imports';
import { submitToApi } from '../../../shared/forms/submit-to-api';
import { FormAlertComponent } from '../../../shared/ui/form-alert.component';

/** The backend's LoginValidator limits. */
const EMAIL_MAX_LENGTH = 256;
const PASSWORD_MAX_LENGTH = 128;

/**
 * Sign in with email and password. The backend checks them with Keycloak and answers with its
 * HTTP-only cookie; this page never sees a token.
 */
@Component({
  selector: 'app-login',
  imports: [...FORM_IMPORTS, FormAlertComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** The page to go back to after signing in (a query parameter, set by the guards). */
  readonly returnUrl = input<string>();

  private readonly model = signal({ email: '', password: '' });

  protected readonly loginForm = form(this.model, (path) => {
    required(path.email, { message: 'Email is required.' });
    maxLength(path.email, EMAIL_MAX_LENGTH, { message: `Email must not exceed ${EMAIL_MAX_LENGTH} characters.` });
    required(path.password, { message: 'Password is required.' });
    maxLength(path.password, PASSWORD_MAX_LENGTH, { message: `Password must not exceed ${PASSWORD_MAX_LENGTH} characters.` });
  });

  protected readonly alertMessages = signal<readonly string[]>([]);

  protected async signIn(event: Event): Promise<void> {
    event.preventDefault();
    await submitToApi(
      this.loginForm,
      () => this.auth.login(this.model()),
      this.alertMessages,
      () => this.router.navigateByUrl(safeReturnUrl(this.returnUrl()) ?? this.auth.homeUrl()),
      { showAuthErrors: true },
    );
  }
}
