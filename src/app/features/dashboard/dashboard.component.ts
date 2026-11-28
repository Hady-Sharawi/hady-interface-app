import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { map, Observable } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { PagedResult } from '../../core/api/paged-result.model';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { AllowancesApi } from '../allowances/allowances.api';
import { BracketsApi } from '../brackets/brackets.api';
import { DepartmentsApi } from '../departments/departments.api';
import { EmployeesApi } from '../employees/employees.api';

/** A one-item page is enough to read the total count of a list. */
const COUNT_ONLY = { page: 1, pageSize: 1 } as const;

const totalOf = <T>(page: Observable<PagedResult<T>>): Observable<number> => page.pipe(map((result) => result.totalCount));

/** HR's home page: totals from the list endpoints and quick links. */
@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, PageHeaderComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private readonly employeesApi = inject(EmployeesApi);
  private readonly departmentsApi = inject(DepartmentsApi);
  private readonly allowancesApi = inject(AllowancesApi);
  private readonly bracketsApi = inject(BracketsApi);

  protected readonly user = inject(AuthService).currentUser;

  // Each total loads on its own, so one failure only blanks its own tile.
  protected readonly tiles = [
    { label: 'Employees', link: '/employees', total: this.total(() => this.employeesApi.getPage(COUNT_ONLY)) },
    {
      label: 'Active employees',
      link: '/employees',
      total: this.total(() => this.employeesApi.getPage({ ...COUNT_ONLY, status: 'Active' })),
    },
    { label: 'Departments', link: '/departments', total: this.total(() => this.departmentsApi.getPage(COUNT_ONLY)) },
    { label: 'Allowances', link: '/allowances', total: this.total(() => this.allowancesApi.getPage(COUNT_ONLY)) },
    { label: 'Tax bands', link: '/brackets', total: this.total(() => this.bracketsApi.getPage({ ...COUNT_ONLY, type: 'TaxBracket' })) },
    {
      label: 'Social insurance caps',
      link: '/brackets',
      total: this.total(() => this.bracketsApi.getPage({ ...COUNT_ONLY, type: 'SocialInsuranceCap' })),
    },
  ];

  private total<T>(load: () => Observable<PagedResult<T>>) {
    return rxResource({ stream: () => totalOf(load()) });
  }
}
