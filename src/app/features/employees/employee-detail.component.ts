import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { NotificationService } from '../../core/notifications/notification.service';
import { ConfirmService } from '../../shared/ui/confirm.service';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { valueOr } from '../../shared/ui/resource-value';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge.component';
import { AllowancesApi } from '../allowances/allowances.api';
import { BracketsApi } from '../brackets/brackets.api';
import { DepartmentsApi } from '../departments/departments.api';
import { PayslipApi } from '../payroll/payslip.api';
import { PayslipPanelComponent } from '../payroll/payslip-panel.component';
import { Payslip } from '../payroll/payslip.model';
import { Employee } from './employee.model';
import { EmployeesApi } from './employees.api';

/** One employee: data, status actions, delete, and the payslip of any month. */
@Component({
  selector: 'app-employee-detail',
  imports: [DecimalPipe, RouterLink, PageHeaderComponent, LoadingComponent, LoadErrorComponent, StatusBadgeComponent, PayslipPanelComponent],
  templateUrl: './employee-detail.component.html',
})
export class EmployeeDetailComponent {
  private readonly employeesApi = inject(EmployeesApi);
  private readonly departmentsApi = inject(DepartmentsApi);
  private readonly bracketsApi = inject(BracketsApi);
  private readonly allowancesApi = inject(AllowancesApi);
  private readonly payslipApi = inject(PayslipApi);
  private readonly notifications = inject(NotificationService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  /** The :id route parameter. */
  readonly id = input.required<string>();
  protected readonly employeeId = computed(() => Number(this.id()));

  protected readonly employee = rxResource({
    params: () => this.employeeId(),
    stream: ({ params }) => this.employeesApi.getById(params),
  });
  private readonly departments = rxResource({ stream: () => this.departmentsApi.getLookup() });
  private readonly caps = rxResource({ stream: () => this.bracketsApi.getLookup('SocialInsuranceCap') });
  private readonly allowances = rxResource({ stream: () => this.allowancesApi.getLookup() });

  /** Names of the related records (the employee only holds their Ids). */
  protected readonly departmentName = computed(() => this.nameOf(valueOr(this.departments, []), valueOr(this.employee, null)?.departmentId));
  protected readonly capName = computed(() => this.nameOf(valueOr(this.caps, []), valueOr(this.employee, null)?.bracketId ?? undefined));
  protected readonly allowanceNames = computed(() => {
    const ids = valueOr(this.employee, null)?.allowanceIds ?? [];
    return valueOr(this.allowances, []).filter((allowance) => ids.includes(allowance.id)).map((allowance) => allowance.name);
  });

  /** A new function per employee, so the payslip panel reloads when the employee changes. */
  protected readonly loadPayslip = computed(() => {
    const id = this.employeeId();
    return (month: string): Observable<Payslip> => this.payslipApi.getForEmployee(id, month);
  });

  protected readonly busy = signal(false);

  protected changeStatus(employee: Employee): void {
    const action = employee.status === 'Active' ? this.employeesApi.deactivate(employee.id) : this.employeesApi.activate(employee.id);
    this.busy.set(true);
    action.subscribe({
      next: (updated) => {
        this.busy.set(false);
        this.notifications.success(updated.status === 'Active' ? 'Employee activated.' : 'Employee deactivated.');
        this.employee.reload();
      },
      error: (error: unknown) => {
        this.busy.set(false);
        this.notifications.failure(error);
      },
    });
  }

  protected async remove(employee: Employee): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: 'Delete employee',
      message: `Delete ${employee.fullName}? An employee with a login account cannot be deleted; delete the user first.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) {
      return;
    }

    this.employeesApi.delete(employee.id).subscribe({
      next: () => {
        this.notifications.success('Employee deleted.');
        this.router.navigate(['/employees']);
      },
      // For example 409 "Employee cannot be deleted while it has a login account."
      error: (error: unknown) => this.notifications.failure(error),
    });
  }

  private nameOf(lookup: readonly { id: number; name: string }[] | undefined, id: number | undefined): string {
    if (id === undefined) {
      return '';
    }

    return lookup?.find((item) => item.id === id)?.name ?? '…';
  }
}
