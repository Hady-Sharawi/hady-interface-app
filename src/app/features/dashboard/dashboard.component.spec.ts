import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  it('shows each total, and "Not available" for a total that failed', async () => {
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    TestBed.tick();

    const page = (totalCount: number) => ({ success: true, errors: [], traceId: 't', data: { items: [], page: 1, pageSize: 1, totalCount, totalPages: totalCount } });
    http.expectOne('/api/employees?page=1&pageSize=1').flush(page(7));
    http.expectOne('/api/employees?page=1&pageSize=1&status=Active').flush(page(6));
    http.expectOne('/api/departments?page=1&pageSize=1').flush(page(4));
    http.expectOne('/api/allowances?page=1&pageSize=1').flush(page(4));
    http.expectOne('/api/brackets?page=1&pageSize=1&type=TaxBracket').flush(page(3));
    http.expectOne('/api/brackets?page=1&pageSize=1&type=SocialInsuranceCap').flush(null, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    const values = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.value'), (value) => value.textContent!.trim());
    expect(values).toEqual(['7', '6', '4', '4', '3', 'Not available']);
  });
});
