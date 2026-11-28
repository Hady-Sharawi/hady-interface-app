import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { EMPLOYEE_USER, HR_USER, signInAs } from '../core/testing/auth-testing';
import { ShellComponent } from './shell.component';

describe('ShellComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  async function renderLinks(): Promise<string[]> {
    const fixture = TestBed.createComponent(ShellComponent);
    await fixture.whenStable();
    const links = (fixture.nativeElement as HTMLElement).querySelectorAll('nav a');
    return Array.from(links, (link) => link.textContent!.trim());
  }

  it('shows an Employee only their own pages', async () => {
    await signInAs(EMPLOYEE_USER);

    expect(await renderLinks()).toEqual(['My profile', 'My payslip']);
  });

  it('shows HR every page', async () => {
    await signInAs(HR_USER);

    expect(await renderLinks()).toEqual([
      'Dashboard', 'Employees', 'Departments', 'Allowances', 'Brackets', 'Users', 'My profile', 'My payslip',
    ]);
  });

  it('signs out and goes to the login page', async () => {
    await signInAs(HR_USER);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(ShellComponent);
    await fixture.whenStable();

    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.user button')!.click();
    TestBed.inject(HttpTestingController).expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });

    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
