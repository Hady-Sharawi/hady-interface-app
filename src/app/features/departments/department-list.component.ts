import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NotificationService } from '../../core/notifications/notification.service';
import { ConfirmService } from '../../shared/ui/confirm.service';
import { debouncedSignal } from '../../shared/ui/debounced-signal';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { PaginationComponent } from '../../shared/ui/pagination.component';
import { DepartmentFormComponent } from './department-form.component';
import { Department } from './department.model';
import { DepartmentsApi } from './departments.api';

const PAGE_SIZE = 10;

/** Departments: paged, searchable list with create, edit and delete. */
@Component({
  selector: 'app-department-list',
  imports: [PageHeaderComponent, PaginationComponent, LoadingComponent, LoadErrorComponent, DepartmentFormComponent],
  templateUrl: './department-list.component.html',
})
export class DepartmentListComponent {
  private readonly api = inject(DepartmentsApi);
  private readonly notifications = inject(NotificationService);
  private readonly confirm = inject(ConfirmService);

  protected readonly page = signal(1);
  protected readonly searchText = signal('');
  private readonly search = debouncedSignal(this.searchText);

  /** The open form: null (closed), 'new', or the department being edited. */
  protected readonly editing = signal<Department | 'new' | null>(null);
  protected readonly editedDepartment = computed(() => {
    const editing = this.editing();
    return editing === 'new' ? null : editing;
  });

  protected readonly departments = rxResource({
    params: () => ({ page: this.page(), pageSize: PAGE_SIZE, search: this.search() }),
    stream: ({ params }) => this.api.getPage(params),
  });

  protected onSearch(value: string): void {
    this.searchText.set(value);
    this.page.set(1);
  }

  protected onSaved(): void {
    this.editing.set(null);
    this.departments.reload();
  }

  protected async remove(department: Department): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: 'Delete department',
      message: `Delete "${department.name}"? A department with employees cannot be deleted.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) {
      return;
    }

    this.api.delete(department.id).subscribe({
      next: () => {
        this.notifications.success('Department deleted.');
        this.departments.reload();
      },
      // For example 409 "Department cannot be deleted because it is assigned to one or more employees."
      error: (error: unknown) => this.notifications.failure(error),
    });
  }
}
