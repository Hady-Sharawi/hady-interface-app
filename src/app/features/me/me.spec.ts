import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MyProfile } from './me.api';
import { MyProfileComponent } from './my-profile.component';

const AHMED: MyProfile = {
  employeeId: 1,
  fullName: 'Ahmed Hassan',
  email: 'ahmed.hassan@example.com',
  jobTitle: 'Senior Backend Engineer',
  departmentName: 'Engineering',
  hireDate: '2022-03-01',
  baseSalary: 20000,
  status: 'Active',
  socialInsuranceCap: 'Standard Social Insurance Cap',
  socialInsurancePercentage: 11,
  allowances: ['Housing', 'Meal', 'Transportation'],
};

describe('MyProfileComponent', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MyProfileComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function render() {
    const fixture = TestBed.createComponent(MyProfileComponent);
    fixture.detectChanges();
    TestBed.tick();
    return fixture;
  }

  it('shows the own record with names instead of ids', async () => {
    const fixture = await render();
    http.expectOne('/api/me/profile').flush({ success: true, data: AHMED, errors: [], traceId: 't' });
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Engineering');
    expect(text).toContain('20,000.00');
    expect(text).toContain('Housing, Meal, Transportation');
  });

  it('sends only the full name when renaming', async () => {
    const fixture = await render();
    http.expectOne('/api/me/profile').flush({ success: true, data: AHMED, errors: [], traceId: 't' });
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector<HTMLInputElement>('#my-full-name')!;
    expect(input.value).toBe('Ahmed Hassan');
    input.value = ' Ahmed H. Hassan ';
    input.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const request = http.expectOne({ method: 'PUT', url: '/api/me/profile' });
    expect(request.request.body).toEqual({ fullName: 'Ahmed H. Hassan' });
  });

  it('explains when no employee is linked to the login', async () => {
    const fixture = await render();
    http.expectOne('/api/me/profile').flush(
      { success: false, data: null, traceId: 't', errors: [{ code: 'MyProfile.NoLinkedEmployee', message: 'No employee record is linked to your account.', field: null }] },
      { status: 404, statusText: 'Not Found' },
    );
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent).toContain(
      'No employee record is linked to your account.',
    );
  });
});
