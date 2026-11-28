import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { form } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../core/notifications/notification.service';
import { FORM_IMPORTS } from '../../shared/forms/form-imports';
import { submitToApi } from '../../shared/forms/submit-to-api';
import { FormAlertComponent } from '../../shared/ui/form-alert.component';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { valueOr } from '../../shared/ui/resource-value';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { AllowancesApi } from '../allowances/allowances.api';
import { BracketsApi } from '../brackets/brackets.api';
import { DepartmentsApi } from '../departments/departments.api';
import { employeeSchema, toFormModel, toRequest } from './employee-form.schema';
import { EmployeesApi } from './employees.api';

/**
 * Creates an employee (/employees/new) or edits one (/employees/:id/edit). The dropdowns come
 * from the lookups: departments, social insurance caps only, and allowances.
 */
@Component({
  selector: 'app-employee-form',
  imports: [...FORM_IMPORTS, RouterLink, FormAlertComponent, LoadErrorComponent, LoadingComponent, PageHeaderComponent],
  templateUrl: './employee-form.component.html',
})
export class EmployeeFormComponent {
  private readonly employeesApi = inject(EmployeesApi);
  private readonly departmentsApi = inject(DepartmentsApi);
  private readonly bracketsApi = inject(BracketsApi);
  private readonly allowancesApi = inject(AllowancesApi);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** The :id route parameter; missing on /employees/new. */
  readonly id = input<string>();

  protected readonly employeeId = computed(() => (this.id() ? Number(this.id()) : null));
  protected readonly isEdit = computed(() => this.employeeId() !== null);

  protected readonly employee = rxResource({
    // No params (undefined) means "nothing to load" on the create page.
    params: () => this.employeeId() ?? undefined,
    stream: ({ params }) => this.employeesApi.getById(params),
  });
  protected readonly departments = rxResource({ stream: () => this.departmentsApi.getLookup() });
  protected readonly caps = rxResource({ stream: () => this.bracketsApi.getLookup('SocialInsuranceCap') });
  protected readonly allowances = rxResource({ stream: () => this.allowancesApi.getLookup() });

  /**
   * The form renders only when every dropdown has its options (and, when editing, the employee is
   * loaded); otherwise a select could get its value before the matching option exists.
   */
  protected readonly ready = computed(
    () =>
      this.departments.hasValue() &&
      this.caps.hasValue() &&
      this.allowances.hasValue() &&
      (!this.isEdit() || this.employee.hasValue()),
  );

  /** Any lookup that failed (shown once above the form). */
  protected readonly lookupError = computed(
    () => this.departments.error() ?? this.caps.error() ?? this.allowances.error() ?? this.employee.error(),
  );

  // Starts again from the loaded employee (or empty values on the create page).
  private readonly model = linkedSignal(() => toFormModel(valueOr(this.employee, undefined)));
  protected readonly employeeForm = form(this.model, employeeSchema);

  protected readonly alertMessages = signal<readonly string[]>([]);

  protected isAllowanceChecked(allowanceId: number): boolean {
    return this.model().allowanceIds.includes(allowanceId);
  }

  /** The allowance checkboxes edit the allowanceIds list. */
  protected toggleAllowance(allowanceId: number, checked: boolean): void {
    this.employeeForm.allowanceIds().value.update((ids) =>
      checked ? [...ids, allowanceId] : ids.filter((id) => id !== allowanceId),
    );
  }

  protected reloadLookups(): void {
    this.departments.reload();
    this.caps.reload();
    this.allowances.reload();
    this.employee.reload();
  }

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    const id = this.employeeId();

    await submitToApi(
      this.employeeForm,
      () => {
        const request = toRequest(this.model());
        return id === null ? this.employeesApi.create(request) : this.employeesApi.update(id, request);
      },
      this.alertMessages,
      (employee) => {
        this.notifications.success(id === null ? 'Employee created.' : 'Employee updated.');
        this.router.navigate(['/employees', employee.id]);
      },
    );
  }
}
