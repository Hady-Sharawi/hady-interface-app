import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { EmployeeStatus, EnumLookupsApi } from '../../shared/lookups/enum-lookups';
import { debouncedSignal } from '../../shared/ui/debounced-signal';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { valueOr } from '../../shared/ui/resource-value';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { PaginationComponent } from '../../shared/ui/pagination.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge.component';
import { DepartmentsApi } from '../departments/departments.api';
import { EmployeesApi } from './employees.api';

const PAGE_SIZE = 10;

/** Employees: paged list with search (name or email), department and status filters. */
@Component({
  selector: 'app-employee-list',
  imports: [DecimalPipe, RouterLink, PageHeaderComponent, PaginationComponent, LoadingComponent, LoadErrorComponent, StatusBadgeComponent],
  templateUrl: './employee-list.component.html',
})
export class EmployeeListComponent {
  private readonly employeesApi = inject(EmployeesApi);
  private readonly departmentsApi = inject(DepartmentsApi);
  private readonly enumLookups = inject(EnumLookupsApi);

  protected readonly page = signal(1);
  protected readonly searchText = signal('');
  protected readonly departmentId = signal<number | null>(null);
  protected readonly status = signal<EmployeeStatus | ''>('');
  private readonly search = debouncedSignal(this.searchText);

  protected readonly departments = rxResource({ stream: () => this.departmentsApi.getLookup() });
  protected readonly enums = rxResource({ stream: () => this.enumLookups.get() });
  protected readonly departmentOptions = computed(() => valueOr(this.departments, []));
  protected readonly statusOptions = computed(() => valueOr(this.enums, null)?.employeeStatuses ?? []);

  /** Department id to name, so the table shows names (the employee list returns Ids). */
  protected readonly departmentNames = computed(
    () => new Map(valueOr(this.departments, []).map((department) => [department.id, department.name])),
  );

  protected readonly employees = rxResource({
    params: () => ({
      page: this.page(),
      pageSize: PAGE_SIZE,
      search: this.search(),
      departmentId: this.departmentId(),
      status: this.status(),
    }),
    stream: ({ params }) => this.employeesApi.getPage(params),
  });

  protected onSearch(value: string): void {
    this.searchText.set(value);
    this.page.set(1);
  }

  protected onDepartmentChange(value: string): void {
    this.departmentId.set(value === '' ? null : Number(value));
    this.page.set(1);
  }

  protected onStatusChange(value: string): void {
    this.status.set(value as EmployeeStatus | '');
    this.page.set(1);
  }
}
