import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { enumLabel } from '../../shared/lookups/enum-lookups';
import { AllowanceFormComponent } from './allowance-form.component';

const ENUMS = {
  success: true,
  errors: [],
  traceId: 't',
  data: { allowanceTypes: ['FixedAmount', 'Percentage'], bracketTypes: ['TaxBracket', 'SocialInsuranceCap'], employeeStatuses: ['Active', 'Inactive'] },
};

describe('AllowanceFormComponent', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AllowanceFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function render() {
    const fixture = TestBed.createComponent(AllowanceFormComponent);
    // Render and run the effects that start the enum request; whenStable would wait for it forever.
    fixture.detectChanges();
    TestBed.tick();
    http.expectOne('/api/lookups/enums').flush(ENUMS);
    await fixture.whenStable();
    return fixture;
  }

  async function fill(fixture: Awaited<ReturnType<typeof render>>, name: string, type: string, value: string) {
    const element = fixture.nativeElement as HTMLElement;
    const nameInput = element.querySelector<HTMLInputElement>('#allowance-name')!;
    nameInput.value = name;
    nameInput.dispatchEvent(new Event('input'));
    const typeSelect = element.querySelector<HTMLSelectElement>('#allowance-type')!;
    typeSelect.value = type;
    typeSelect.dispatchEvent(new Event('input')); // browsers fire input (and change) on a select
    const valueInput = element.querySelector<HTMLInputElement>('#allowance-value')!;
    valueInput.value = value;
    valueInput.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('offers the allowance types from the backend', async () => {
    const fixture = await render();

    const options = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('#allowance-type option'), (o) => o.textContent!.trim());
    expect(options).toEqual(['Choose a type', 'Fixed amount', 'Percentage']);
  });

  it('rejects a percentage above 100 but allows a fixed amount above 100', async () => {
    const fixture = await render();

    await fill(fixture, 'Bonus', 'Percentage', '150');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('A percentage allowance cannot be more than 100.');
    http.expectNone('/api/allowances');

    await fill(fixture, 'Housing', 'FixedAmount', '3000');
    const request = http.expectOne({ method: 'POST', url: '/api/allowances' });
    expect(request.request.body).toEqual({ name: 'Housing', type: 'FixedAmount', value: 3000 });
  });

  it('rejects zero and three decimals', async () => {
    const fixture = await render();

    await fill(fixture, 'Meal', 'Percentage', '0');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Value must be greater than 0.');

    await fill(fixture, 'Meal', 'Percentage', '2.555');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Value can have at most 2 decimal places.');
    http.expectNone('/api/allowances');
  });
});

describe('enumLabel', () => {
  it('turns enum names into words', () => {
    expect(enumLabel('SocialInsuranceCap')).toBe('Social insurance cap');
    expect(enumLabel('Active')).toBe('Active');
  });
});
