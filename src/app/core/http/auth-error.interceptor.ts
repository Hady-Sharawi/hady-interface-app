import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { FALLBACK_MESSAGES } from '../api/api-failure';
import { apiUrl, isApiRequest } from '../api/api-url';
import { AuthService } from '../auth/auth.service';
import { safeReturnUrl } from '../auth/return-url';
import { NotificationService } from '../notifications/notification.service';

/** Calls whose 401/403 is an expected answer (signed out, wrong password, no role), not an expired session. */
const SESSION_CHECK_URLS = [apiUrl('auth/me'), apiUrl('auth/login'), apiUrl('auth/logout')];

/**
 * Handles the two session answers in one place:
 * - 401: the cookie expired or was removed, so forget the user and go to the login page;
 * - 403: the role may not do this, so say so.
 * The error still reaches the caller (which can stop its loading state); callers do not show
 * these two statuses again (see isHandledGlobally).
 */
export const authErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notifications = inject(NotificationService);

  return next(request).pipe(
    catchError((error: unknown) => {
      // The session calls answer for themselves (the login form shows their message).
      if (error instanceof HttpErrorResponse && isApiRequest(request.url) && !SESSION_CHECK_URLS.includes(request.url)) {
        if (error.status === 401) {
          auth.clear();
          notifications.error(FALLBACK_MESSAGES.unauthorized);
          const returnUrl = safeReturnUrl(router.url);
          router.navigate(['/login'], { queryParams: returnUrl ? { returnUrl } : {} });
        } else if (error.status === 403) {
          notifications.error(FALLBACK_MESSAGES.forbidden);
        }
      }

      return throwError(() => error);
    }),
  );
};
