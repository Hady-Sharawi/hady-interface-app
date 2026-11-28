import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BracketFormComponent } from './bracket-form.component';
import { BracketsApi } from './brackets.api';

const ENUMS = {
  success: true,
  errors: [],
  traceId: 't',
  data: { allowanceTypes: ['FixedAmount', 'Percentage'], bracketTypes: ['TaxBracket', 'SocialInsuranceCap'], employeeStatuses: ['Active', 'Inactive'] },
};

describe('brackets', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [BracketFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  it('asks the lookup for one type only when a type is given', () => {
    const api = TestBed.inject(BracketsApi);

    api.getLookup('SocialInsuranceCap').subscribe();
    api.getLookup().subscribe();

    expect(http.expectOne('/api/brackets/lookup?type=SocialInsuranceCap').request.method).toBe('GET');
    expect(http.expectOne('/api/brackets/lookup').request.params.keys()).toEqual([]);
  });

  it('sends the type filter with the list only when one is chosen', () => {
    const api = TestBed.inject(BracketsApi);

    api.getPage({ page: 1, pageSize: 10, search: '', type: 'TaxBracket' }).subscribe();

    expect(http.expectOne('/api/brackets?page=1&pageSize=10&type=TaxBracket')).toBeTruthy();
  });

  it('rejects a percentage above 100 and a negative salary', async () => {
    const fixture = TestBed.createComponent(BracketFormComponent);
    fixture.detectChanges();
    TestBed.tick();
    http.expectOne('/api/lookups/enums').flush(ENUMS);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const set = (selector: string, value: string) => {
      const control = element.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
      control.value = value;
      control.dispatchEvent(new Event('input'));
    };
    set('#bracket-name', 'Tax Band 25%');
    set('#bracket-type', 'TaxBracket');
    set('#bracket-salary', '-1');
    set('#bracket-percentage', '120');
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.textContent).toContain('Salary must be 0 or greater.');
    expect(element.textContent).toContain('Deduction percentage must be between 0 and 100.');
    expect(element.textContent).toContain('The lower bound of the band');
    http.expectNone('/api/brackets');
  });
});
