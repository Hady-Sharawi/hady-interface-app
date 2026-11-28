import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { HR_USER } from '../../../core/testing/auth-testing';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  async function fillAndSubmit(fixture: ReturnType<typeof TestBed.createComponent<LoginComponent>>, email: string, password: string) {
    const element = fixture.nativeElement as HTMLElement;
    const emailInput = element.querySelector<HTMLInputElement>('#email')!;
    const passwordInput = element.querySelector<HTMLInputElement>('#password')!;
    emailInput.value = email;
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = password;
    passwordInput.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  it('shows the required messages without calling the API', async () => {
    const fixture = TestBed.createComponent(LoginComponent);
    await fixture.whenStable();

    await fillAndSubmit(fixture, '', '');
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Email is required.');
    expect(text).toContain('Password is required.');
    const email = (fixture.nativeElement as HTMLElement).querySelector('#email')!;
    expect(email.getAttribute('aria-invalid')).toBe('true');
    expect(email.getAttribute('aria-describedby')).toBe('email-errors');
    TestBed.inject(HttpTestingController).expectNone('/api/auth/login');
  });

  it('shows the backend message when the credentials are wrong', async () => {
    const fixture = TestBed.createComponent(LoginComponent);
    await fixture.whenStable();

    await fillAndSubmit(fixture, 'sara.mahmoud@example.com', 'wrong');
    TestBed.inject(HttpTestingController)
      .expectOne('/api/auth/login')
      .flush(
        { success: false, data: null, traceId: 't', errors: [{ code: 'Auth.InvalidCredentials', message: 'Invalid email or password.', field: null }] },
        { status: 401, statusText: 'Unauthorized' },
      );
    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent).toContain('Invalid email or password.');
  });

  it('goes to the home page of the role after signing in', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(LoginComponent);
    await fixture.whenStable();

    await fillAndSubmit(fixture, 'sara.mahmoud@example.com', 'Hr@12345');
    const request = TestBed.inject(HttpTestingController).expectOne('/api/auth/login');
    expect(request.request.body).toEqual({ email: 'sara.mahmoud@example.com', password: 'Hr@12345' });
    request.flush({ success: true, data: HR_USER, errors: [], traceId: 't' });
    await fixture.whenStable();

    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });
});
