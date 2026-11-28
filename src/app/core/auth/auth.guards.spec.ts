import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { EMPLOYEE_USER, HR_USER, signInAs } from '../testing/auth-testing';
import { authGuard, guestGuard, roleGuard } from './auth.guards';
import { Roles } from './roles';
import { safeReturnUrl } from './return-url';

@Component({ template: '' })
class PageStub {}

describe('route guards', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'login', component: PageStub, canActivate: [guestGuard] },
          { path: 'forbidden', component: PageStub },
          { path: 'dashboard', component: PageStub },
          { path: 'me/profile', component: PageStub },
          { path: 'employees', component: PageStub, canActivate: [authGuard], canMatch: [roleGuard(Roles.Hr)] },
          { path: 'account', component: PageStub, canActivate: [authGuard] },
        ]),
      ],
    });
  });

  const navigate = async (url: string) => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return router.url;
  };

  it('sends a signed-out user to login with the page as returnUrl', async () => {
    await signInAs(null);

    expect(await navigate('/employees')).toBe('/login?returnUrl=%2Femployees');
    expect(await navigate('/account')).toBe('/login?returnUrl=%2Faccount');
  });

  it('sends a user without the role to the forbidden page', async () => {
    await signInAs(EMPLOYEE_USER);

    expect(await navigate('/employees')).toBe('/forbidden');
  });

  it('lets a user with the role in', async () => {
    await signInAs(HR_USER);

    expect(await navigate('/employees')).toBe('/employees');
  });

  it('sends a signed-in user away from the login page to their home', async () => {
    await signInAs(EMPLOYEE_USER);

    expect(await navigate('/login')).toBe('/me/profile');
  });

  it('sends HR home to the dashboard', async () => {
    await signInAs(HR_USER);

    expect(await navigate('/login')).toBe('/dashboard');
  });
});

describe('safeReturnUrl', () => {
  it('keeps app paths', () => {
    expect(safeReturnUrl('/employees/1?tab=payslip')).toBe('/employees/1?tab=payslip');
  });

  it.each([null, '', 'https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', '/login', '/login?returnUrl=%2F'])(
    'rejects %s',
    (url) => {
      expect(safeReturnUrl(url)).toBeNull();
    },
  );
});
