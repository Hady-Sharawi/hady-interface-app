import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';
import { Role } from './roles';

/*
 * The guards only shape the user experience (no page flashes, no menu items you cannot use).
 * The backend checks every request again; the guards are not the security boundary.
 */

/** Pages that need a signed-in user. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  return auth.isAuthenticated() ? true : loginUrl(inject(Router), state.url);
};

/**
 * Feature routes for some roles only. canMatch runs before the lazy feature is downloaded, so a
 * user never even loads the code of pages their role cannot use.
 */
export function roleGuard(...roles: Role[]): CanMatchFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (!auth.isAuthenticated()) {
      return loginUrl(router, navigatingTo(router));
    }

    return auth.hasAnyRole(roles) ? true : router.createUrlTree(['/forbidden']);
  };
}

/** The login page is for signed-out users; a signed-in user goes to their home page. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isAuthenticated() ? inject(Router).createUrlTree([auth.homeUrl()]) : true;
};

/** "/" sends each user to the home page of their role. */
export const homeRedirectGuard: CanActivateFn = () =>
  inject(Router).createUrlTree([inject(AuthService).homeUrl()]);

function loginUrl(router: Router, returnUrl: string): UrlTree {
  return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
}

/** The URL of the navigation in progress (during canMatch the router has not moved yet). */
function navigatingTo(router: Router): string {
  return router.currentNavigation()?.extractedUrl.toString() ?? router.url;
}
