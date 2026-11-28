import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { currentMonth } from './month-picker.component';
import { PayslipPanelComponent } from './payslip-panel.component';
import { PayslipApi } from './payslip.api';
import { Payslip } from './payslip.model';

/** Ahmed Hassan, March 2026, exactly as the backend calculates it for the seed data. */
const AHMED_MARCH: Payslip = {
  employeeId: 1,
  employeeName: 'Ahmed Hassan',
  month: '2026-03',
  baseSalary: 20000,
  allowances: [
    { allowanceId: 1, name: 'Transportation', type: 'FixedAmount', value: 1000, amount: 1000 },
    { allowanceId: 2, name: 'Housing', type: 'FixedAmount', value: 3000, amount: 3000 },
    { allowanceId: 3, name: 'Meal', type: 'Percentage', value: 5, amount: 1000 },
  ],
  totalAllowances: 5000,
  grossSalary: 25000,
  taxBands: [
    { from: 0, to: 5000, rate: 0, taxableAmount: 5000, tax: 0 },
    { from: 5000, to: 15000, rate: 10, taxableAmount: 10000, tax: 1000 },
    { from: 15000, to: null, rate: 20, taxableAmount: 10000, tax: 2000 },
  ],
  incomeTax: 3000,
  socialInsurance: { insuredSalary: 14000, rate: 11, capApplied: true, amount: 1540 },
  otherDeductions: 0,
  totalDeductions: 4540,
  netSalary: 20460,
};

describe('payslip panel', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PayslipPanelComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  function render() {
    const fixture = TestBed.createComponent(PayslipPanelComponent);
    const api = TestBed.inject(PayslipApi);
    fixture.componentRef.setInput('load', (month: string) => api.getForEmployee(1, month));
    fixture.detectChanges();
    TestBed.tick();
    return fixture;
  }

  it('loads the current month and shows the backend figures', async () => {
    const fixture = render();

    http.expectOne(`/api/employees/1/payslip?month=${currentMonth()}`).flush({ success: true, data: AHMED_MARCH, errors: [], traceId: 't' });
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Net salary');
    expect(text).toContain('20,460.00');
    expect(text).toContain('limited by the cap');
    expect(text).toContain('From 15,000.00');
  });

  it('shows the business rule message of an inactive employee', async () => {
    const fixture = render();

    http.expectOne(() => true).flush(
      {
        success: false,
        data: null,
        traceId: 't',
        errors: [{ code: 'Payroll.InactiveEmployee', message: 'A payslip cannot be generated for an inactive employee.', field: null }],
      },
      { status: 422, statusText: 'Unprocessable Entity' },
    );
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent).toContain(
      'A payslip cannot be generated for an inactive employee.',
    );
  });

  it('asks for the chosen month', async () => {
    const fixture = render();
    http.expectOne(() => true).flush({ success: true, data: AHMED_MARCH, errors: [], traceId: 't' });
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const monthInput = element.querySelector<HTMLInputElement>('#payslip-month')!;
    monthInput.value = '2026-03';
    monthInput.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
    TestBed.tick();

    expect(http.expectOne('/api/employees/1/payslip?month=2026-03')).toBeTruthy();
  });
});

describe('payslip api', () => {
  it('asks for the signed-in user own payslip', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });

    TestBed.inject(PayslipApi).getMine('2026-03').subscribe();

    expect(TestBed.inject(HttpTestingController).expectOne('/api/me/payslip?month=2026-03')).toBeTruthy();
  });
});
