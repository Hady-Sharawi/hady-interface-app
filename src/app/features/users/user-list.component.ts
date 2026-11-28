import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../core/notifications/notification.service';
import { ConfirmService } from '../../shared/ui/confirm.service';
import { debouncedSignal } from '../../shared/ui/debounced-signal';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { valueOr } from '../../shared/ui/resource-value';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { PaginationComponent } from '../../shared/ui/pagination.component';
import { EmployeesApi } from '../employees/employees.api';
import { User } from './user.model';
import { UsersApi } from './users.api';

const PAGE_SIZE = 10;

/** Login accounts with their role and linked employee. */
@Component({
  selector: 'app-user-list',
  imports: [RouterLink, PageHeaderComponent, PaginationComponent, LoadingComponent, LoadErrorComponent],
  templateUrl: './user-list.component.html',
})
export class UserListComponent {
  private readonly api = inject(UsersApi);
  private readonly employeesApi = inject(EmployeesApi);
  private readonly notifications = inject(NotificationService);
  private readonly confirm = inject(ConfirmService);

  protected readonly page = signal(1);
  protected readonly searchText = signal('');
  private readonly search = debouncedSignal(this.searchText);

  private readonly employees = rxResource({ stream: () => this.employeesApi.getLookup() });

  /** Employee id to name, for the "Employee" column (the user list returns the id). */
  protected readonly employeeNames = computed(
    () => new Map(valueOr(this.employees, []).map((employee) => [employee.id, employee.name])),
  );

  // 503 when Keycloak is down: the load error shows "The authentication service is unavailable."
  protected readonly users = rxResource({
    params: () => ({ page: this.page(), pageSize: PAGE_SIZE, search: this.search() }),
    stream: ({ params }) => this.api.getPage(params),
  });

  protected onSearch(value: string): void {
    this.searchText.set(value);
    this.page.set(1);
  }

  protected async remove(user: User): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: 'Delete user',
      message: `Delete the login of ${user.firstName} ${user.lastName}? The employee record stays and is unlinked.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) {
      return;
    }

    this.api.delete(user.id).subscribe({
      next: () => {
        this.notifications.success('User deleted.');
        this.users.reload();
      },
      error: (error: unknown) => this.notifications.failure(error),
    });
  }
}
