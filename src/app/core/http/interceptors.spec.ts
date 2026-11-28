import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { NotificationService } from '../notifications/notification.service';
import { HR_USER, signInAs } from '../testing/auth-testing';
import { authErrorInterceptor } from './auth-error.interceptor';
import { credentialsInterceptor } from './credentials.interceptor';

describe('http interceptors', () => {
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([credentialsInterceptor, authErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it('sends credentials with API calls only', () => {
    http.get('/api/departments').subscribe();
    http.get('https://example.com/public.json').subscribe();

    expect(backend.expectOne('/api/departments').request.withCredentials).toBe(true);
    expect(backend.expectOne('https://example.com/public.json').request.withCredentials).toBe(false);
  });

  it('on a 401 forgets the user and goes to the login page', async () => {
    await signInAs(HR_USER);
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const call = firstValueFrom(http.get('/api/employees'));
    backend.expectOne('/api/employees').flush(null, { status: 401, statusText: 'Unauthorized' });

    await expect(call).rejects.toBeTruthy();
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login'], expect.anything());
  });

  it('does not treat a failed login as an expired session', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');

    const call = firstValueFrom(http.post('/api/auth/login', {}));
    backend.expectOne('/api/auth/login').flush(null, { status: 401, statusText: 'Unauthorized' });

    await expect(call).rejects.toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('on a 403 tells the user they have no permission', async () => {
    const notifications = TestBed.inject(NotificationService);

    const call = firstValueFrom(http.delete('/api/departments/1'));
    backend.expectOne('/api/departments/1').flush(null, { status: 403, statusText: 'Forbidden' });

    await expect(call).rejects.toBeTruthy();
    expect(notifications.notifications().map((toast) => toast.kind)).toEqual(['error']);
  });
});
