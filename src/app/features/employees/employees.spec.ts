import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { provideRouter, Router } from '@angular/router';
import { EmployeeFormComponent } from './employee-form.component';
import { EmployeeFormModel, employeeSchema, toFormModel, toRequest } from './employee-form.schema';
import { Employee } from './employee.model';

const validModel = (): EmployeeFormModel => ({
  fullName: 'Laila Samir',
  email: 'laila.samir@example.com',
  jobTitle: 'QA Engineer',
  departmentId: '1',
  hireDate: '2024-06-01',
  baseSalary: 11000,
  socialInsurancePercentage: 11,
  bracketId: '4',
  allowanceIds: [1, 3],
});

function createForm(model: EmployeeFormModel) {
  return TestBed.runInInjectionContext(() => form(signal(model), employeeSchema));
}

const messagesOf = (field: () => { errors: () => { message?: string }[] }) => field().errors().map((error) => error.message);

describe('employee form rules', () => {
  it('accepts a valid employee', () => {
    expect(createForm(validModel())().valid()).toBe(true);
  });

  it('needs a cap when the social insurance percentage is 0', () => {
    const tree = createForm({ ...validModel(), socialInsurancePercentage: 0, bracketId: '' });

    expect(messagesOf(tree.bracketId)).toEqual(['A social insurance percentage of 0 needs a social insurance cap.']);
  });

  it('accepts 0 % with a cap, and a percentage without a cap', () => {
    expect(createForm({ ...validModel(), socialInsurancePercentage: 0, bracketId: '4' })().valid()).toBe(true);
    expect(createForm({ ...validModel(), socialInsurancePercentage: 11, bracketId: '' })().valid()).toBe(true);
  });

  it('applies the backend salary, percentage, date and length rules', () => {
    const tree = createForm({
      ...validModel(),
      fullName: 'a'.repeat(101),
      email: 'not-an-email',
      hireDate: '2999-01-01',
      baseSalary: 0,
      socialInsurancePercentage: 100.5,
    });

    expect(messagesOf(tree.fullName)).toEqual(['Full name must not exceed 100 characters.']);
    expect(messagesOf(tree.email)).toEqual(['Email is not a valid email address.']);
    expect(messagesOf(tree.hireDate)).toEqual(['Hire date cannot be in the future.']);
    expect(messagesOf(tree.baseSalary)).toEqual(['Base monthly salary must be greater than 0.']);
    expect(messagesOf(tree.socialInsurancePercentage)).toEqual(['Social insurance percentage must be between 0 and 100.']);
  });

  it('requires every mandatory field', () => {
    const tree = createForm(toFormModel(undefined));

    expect(messagesOf(tree.fullName)).toEqual(['Full name is required.']);
    expect(messagesOf(tree.departmentId)).toEqual(['Department is required.']);
    expect(messagesOf(tree.baseSalary)).toEqual(['Base monthly salary is required.']);
    expect(messagesOf(tree.socialInsurancePercentage)).toEqual(['Social insurance percentage is required (use 0 with a social insurance cap).']);
  });

  it('maps the form to the backend request', () => {
    expect(toRequest({ ...validModel(), fullName: ' Laila Samir ', bracketId: '' })).toEqual({
      fullName: 'Laila Samir',
      email: 'laila.samir@example.com',
      jobTitle: 'QA Engineer',
      departmentId: 1,
      hireDate: '2024-06-01',
      baseSalary: 11000,
      socialInsurancePercentage: 11,
      bracketId: null,
      allowanceIds: [1, 3],
    });
  });

  it('fills the form from an employee', () => {
    const employee: Employee = {
      id: 3, fullName: 'Omar Khaled', email: 'omar.khaled@example.com', jobTitle: 'Accountant', departmentId: 3,
      hireDate: '2023-09-01', baseSalary: 8000, status: 'Active', bracketId: 4, socialInsurancePercentage: 0, allowanceIds: [1],
    };

    expect(toFormModel(employee)).toEqual({
      fullName: 'Omar Khaled', email: 'omar.khaled@example.com', jobTitle: 'Accountant', departmentId: '3',
      hireDate: '2023-09-01', baseSalary: 8000, socialInsurancePercentage: 0, bracketId: '4', allowanceIds: [1],
    });
  });
});

describe('EmployeeFormComponent', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EmployeeFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  const ok = (data: unknown) => ({ success: true, data, errors: [], traceId: 't' });

  async function renderCreatePage() {
    const fixture = TestBed.createComponent(EmployeeFormComponent);
    fixture.detectChanges();
    TestBed.tick();
    http.expectOne('/api/departments/lookup').flush(ok([{ id: 1, name: 'Engineering' }]));
    http.expectOne('/api/brackets/lookup?type=SocialInsuranceCap').flush(ok([{ id: 4, name: 'Standard Social Insurance Cap' }]));
    http.expectOne('/api/allowances/lookup').flush(ok([{ id: 1, name: 'Transportation' }, { id: 3, name: 'Meal' }]));
    await fixture.whenStable();
    return fixture;
  }

  function fill(element: HTMLElement, selector: string, value: string) {
    const control = element.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
    control.value = value;
    control.dispatchEvent(new Event('input'));
  }

  it('creates an employee from the dropdowns and shows a duplicate email under Email', async () => {
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = await renderCreatePage();
    const element = fixture.nativeElement as HTMLElement;

    fill(element, '#employee-full-name', 'Laila Samir');
    fill(element, '#employee-email', 'ahmed.hassan@example.com');
    fill(element, '#employee-job-title', 'QA Engineer');
    fill(element, '#employee-department', '1');
    fill(element, '#employee-hire-date', '2024-06-01');
    fill(element, '#employee-base-salary', '11000');
    fill(element, '#employee-social-insurance', '0');
    fill(element, '#employee-cap', '4');
    const meal = element.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')[1];
    meal.checked = true;
    meal.dispatchEvent(new Event('change'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const request = http.expectOne({ method: 'POST', url: '/api/employees' });
    expect(request.request.body).toEqual({
      fullName: 'Laila Samir',
      email: 'ahmed.hassan@example.com',
      jobTitle: 'QA Engineer',
      departmentId: 1,
      hireDate: '2024-06-01',
      baseSalary: 11000,
      socialInsurancePercentage: 0,
      bracketId: 4,
      allowanceIds: [3],
    });

    request.flush(
      { success: false, data: null, traceId: 't', errors: [{ code: 'Employee.EmailTaken', message: 'An employee with this email already exists.', field: null }] },
      { status: 409, statusText: 'Conflict' },
    );
    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('An employee with this email already exists.');
  });

  it('shows a backend field error under its field', async () => {
    const fixture = await renderCreatePage();
    const element = fixture.nativeElement as HTMLElement;
    fill(element, '#employee-full-name', 'Laila Samir');
    fill(element, '#employee-email', 'laila.samir@example.com');
    fill(element, '#employee-job-title', 'QA Engineer');
    fill(element, '#employee-department', '1');
    fill(element, '#employee-hire-date', '2024-06-01');
    fill(element, '#employee-base-salary', '11000');
    fill(element, '#employee-social-insurance', '11');
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    http.expectOne('/api/employees').flush(
      { success: false, data: null, traceId: 't', errors: [{ code: 'Validation.HireDate', message: 'Hire date cannot be in the future.', field: 'hireDate' }] },
      { status: 400, statusText: 'Bad Request' },
    );
    // submit() attaches the server errors after its action resolves; let it finish first.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.querySelector('#employee-hire-date-errors')?.textContent).toContain('Hire date cannot be in the future.');
    expect(element.querySelector('#employee-hire-date')?.getAttribute('aria-invalid')).toBe('true');
  });
});
