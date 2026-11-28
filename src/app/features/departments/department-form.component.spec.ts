import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DepartmentFormComponent } from './department-form.component';

describe('DepartmentFormComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DepartmentFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  async function typeAndSave(fixture: ReturnType<typeof TestBed.createComponent<DepartmentFormComponent>>, name: string) {
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector<HTMLInputElement>('#department-name')!;
    input.value = name;
    input.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  it('creates a department with the trimmed name', async () => {
    const fixture = TestBed.createComponent(DepartmentFormComponent);
    const saved = vi.fn();
    fixture.componentInstance.saved.subscribe(saved);
    await fixture.whenStable();

    await typeAndSave(fixture, '  Marketing ');
    const request = TestBed.inject(HttpTestingController).expectOne({ method: 'POST', url: '/api/departments' });
    expect(request.request.body).toEqual({ name: 'Marketing' });
    request.flush({ success: true, data: { id: 5, name: 'Marketing' }, errors: [], traceId: 't' });
    await fixture.whenStable();

    expect(saved).toHaveBeenCalledWith({ id: 5, name: 'Marketing' });
  });

  it('renames the department it was given', async () => {
    const fixture = TestBed.createComponent(DepartmentFormComponent);
    fixture.componentRef.setInput('department', { id: 1, name: 'Engineering' });
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#department-name')!.value).toBe('Engineering');
    await typeAndSave(fixture, 'Software Engineering');

    TestBed.inject(HttpTestingController).expectOne({ method: 'PUT', url: '/api/departments/1' });
  });

  it('shows the backend conflict message', async () => {
    const fixture = TestBed.createComponent(DepartmentFormComponent);
    await fixture.whenStable();

    await typeAndSave(fixture, 'Engineering');
    TestBed.inject(HttpTestingController)
      .expectOne('/api/departments')
      .flush(
        { success: false, data: null, traceId: 't', errors: [{ code: 'Department.NameTaken', message: 'A department with this name already exists.', field: null }] },
        { status: 409, statusText: 'Conflict' },
      );
    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent).toContain(
      'A department with this name already exists.',
    );
  });

  it('rejects a name over 100 characters without calling the API', async () => {
    const fixture = TestBed.createComponent(DepartmentFormComponent);
    await fixture.whenStable();

    await typeAndSave(fixture, 'a'.repeat(101));
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Department name must not exceed 100 characters.');
    TestBed.inject(HttpTestingController).expectNone('/api/departments');
  });
});
