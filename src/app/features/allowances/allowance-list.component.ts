import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NotificationService } from '../../core/notifications/notification.service';
import { EnumLabelPipe } from '../../shared/lookups/enum-lookups';
import { ConfirmService } from '../../shared/ui/confirm.service';
import { debouncedSignal } from '../../shared/ui/debounced-signal';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { PaginationComponent } from '../../shared/ui/pagination.component';
import { AllowanceFormComponent } from './allowance-form.component';
import { Allowance } from './allowance.model';
import { AllowancesApi } from './allowances.api';

const PAGE_SIZE = 10;

/** Allowances: paged, searchable list with create, edit and delete. */
@Component({
  selector: 'app-allowance-list',
  imports: [
    DecimalPipe,
    EnumLabelPipe,
    PageHeaderComponent,
    PaginationComponent,
    LoadingComponent,
    LoadErrorComponent,
    AllowanceFormComponent,
  ],
  templateUrl: './allowance-list.component.html',
})
export class AllowanceListComponent {
  private readonly api = inject(AllowancesApi);
  private readonly notifications = inject(NotificationService);
  private readonly confirm = inject(ConfirmService);

  protected readonly page = signal(1);
  protected readonly searchText = signal('');
  private readonly search = debouncedSignal(this.searchText);

  /** The open form: null (closed), 'new', or the allowance being edited. */
  protected readonly editing = signal<Allowance | 'new' | null>(null);
  protected readonly editedAllowance = computed(() => {
    const editing = this.editing();
    return editing === 'new' ? null : editing;
  });

  protected readonly allowances = rxResource({
    params: () => ({ page: this.page(), pageSize: PAGE_SIZE, search: this.search() }),
    stream: ({ params }) => this.api.getPage(params),
  });

  protected onSearch(value: string): void {
    this.searchText.set(value);
    this.page.set(1);
  }

  protected onSaved(): void {
    this.editing.set(null);
    this.allowances.reload();
  }

  protected async remove(allowance: Allowance): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: 'Delete allowance',
      message: `Delete "${allowance.name}"? An allowance that employees have cannot be deleted.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) {
      return;
    }

    this.api.delete(allowance.id).subscribe({
      next: () => {
        this.notifications.success('Allowance deleted.');
        this.allowances.reload();
      },
      error: (error: unknown) => this.notifications.failure(error),
    });
  }
}
