import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { catchError, finalize, firstValueFrom, map, Observable, of, tap } from 'rxjs';
import { ApiResponse } from '../api/api-response.model';
import { apiUrl, unwrap } from '../api/api-url';
import { CurrentUser, LoginRequest } from './auth.models';
import { Role, Roles } from './roles';

/**
 * The session. The backend keeps it in an HTTP-only cookie that this code can never read, so the
 * browser stores nothing: the signed-in user lives only in this signal and is asked for again
 * (GET /api/auth/me) when the app starts.
 */
@Service()
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly user = signal<CurrentUser | null>(null);

  readonly currentUser = this.user.asReadonly();
  readonly isAuthenticated = computed(() => this.user() !== null);
  readonly isHr = computed(() => this.hasRole(Roles.Hr));
  readonly isEmployee = computed(() => this.hasRole(Roles.Employee));

  /** Restores the session from the cookie, if there is one. Never fails: no session means signed out. */
  loadCurrentUser(): Promise<void> {
    const request = this.http.get<ApiResponse<CurrentUser>>(apiUrl('auth/me')).pipe(
      unwrap(),
      catchError(() => of(null)),
      tap((user) => this.user.set(user)),
      map(() => undefined),
    );

    return firstValueFrom(request);
  }

  /** Signs in; the backend answers with the cookie and the signed-in user. */
  login(request: LoginRequest): Observable<CurrentUser> {
    return this.http.post<ApiResponse<CurrentUser>>(apiUrl('auth/login'), request).pipe(
      unwrap(),
      tap((user) => this.user.set(user)),
    );
  }

  /** Signs out on the backend (removes the cookie) and forgets the user, even if the call fails. */
  logout(): Observable<void> {
    return this.http.post<void>(apiUrl('auth/logout'), null).pipe(finalize(() => this.clear()));
  }

  /** Forgets the user locally (used when the backend says the session has ended). */
  clear(): void {
    this.user.set(null);
  }

  hasRole(role: Role): boolean {
    return this.user()?.roles.includes(role) ?? false;
  }

  hasAnyRole(roles: readonly Role[]): boolean {
    return roles.some((role) => this.hasRole(role));
  }

  /** The first page for the signed-in user's role. */
  homeUrl(): string {
    return this.isHr() ? '/dashboard' : '/me/profile';
  }
}
