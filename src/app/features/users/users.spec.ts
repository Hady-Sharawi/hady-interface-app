import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { UserCreateComponent } from './user-create.component';
import { UsersApi } from './users.api';

describe('UserCreateComponent', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [UserCreateComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  const ok = (data: unknown) => ({ success: true, data, errors: [], traceId: 't' });

  async function render() {
    const fixture = TestBed.createComponent(UserCreateComponent);
    fixture.detectChanges();
    TestBed.tick();
    http.expectOne('/api/users/roles').flush(ok(['HR', 'Employee']));
    http.expectOne('/api/employees/lookup?withoutLogin=true').flush(ok([{ id: 3, name: 'Omar Khaled' }]));
    await fixture.whenStable();
    return fixture;
  }

  function fill(element: HTMLElement, values: Record<string, string>) {
    for (const [selector, value] of Object.entries(values)) {
      const control = element.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
      control.value = value;
      control.dispatchEvent(new Event('input'));
    }
  }

  const omar = { '#user-email': 'omar.khaled@example.com', '#user-first-name': 'Omar', '#user-last-name': 'Khaled', '#user-password': 'Employee@12345' };

  it('needs an employee for an Employee login', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;

    fill(element, { ...omar, '#user-role': 'Employee' });
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.textContent).toContain('An Employee login must be linked to an employee.');
    http.expectNone('/api/users');
  });

  it('creates an Employee login linked to the chosen employee', async () => {
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;

    fill(element, { ...omar, '#user-role': 'Employee', '#user-employee': '3' });
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(http.expectOne({ method: 'POST', url: '/api/users' }).request.body).toEqual({
      email: 'omar.khaled@example.com',
      firstName: 'Omar',
      lastName: 'Khaled',
      password: 'Employee@12345',
      role: 'Employee',
      employeeId: 3,
    });
  });

  it('rejects a short password', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;

    fill(element, { ...omar, '#user-password': 'short', '#user-role': 'HR' });
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.textContent).toContain('Password must be between 8 and 128 characters.');
  });
});

describe('UsersApi', () => {
  it('encodes the user id in the url', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });

    TestBed.inject(UsersApi).delete('a/b').subscribe();

    expect(TestBed.inject(HttpTestingController).expectOne('/api/users/a%2Fb').request.method).toBe('DELETE');
  });
});
