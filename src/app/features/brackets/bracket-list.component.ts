import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NotificationService } from '../../core/notifications/notification.service';
import { BracketType, EnumLabelPipe, EnumLookupsApi } from '../../shared/lookups/enum-lookups';
import { ConfirmService } from '../../shared/ui/confirm.service';
import { debouncedSignal } from '../../shared/ui/debounced-signal';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { valueOr } from '../../shared/ui/resource-value';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { PaginationComponent } from '../../shared/ui/pagination.component';
import { BracketFormComponent } from './bracket-form.component';
import { Bracket } from './bracket.model';
import { BracketsApi } from './brackets.api';

const PAGE_SIZE = 10;

/** Tax bands and social insurance caps: paged list with a type filter, create, edit and delete. */
@Component({
  selector: 'app-bracket-list',
  imports: [DecimalPipe, EnumLabelPipe, PageHeaderComponent, PaginationComponent, LoadingComponent, LoadErrorComponent, BracketFormComponent],
  templateUrl: './bracket-list.component.html',
})
export class BracketListComponent {
  private readonly api = inject(BracketsApi);
  private readonly enumLookups = inject(EnumLookupsApi);
  private readonly notifications = inject(NotificationService);
  private readonly confirm = inject(ConfirmService);

  protected readonly page = signal(1);
  protected readonly searchText = signal('');
  protected readonly type = signal<BracketType | ''>('');
  private readonly search = debouncedSignal(this.searchText);

  protected readonly enums = rxResource({ stream: () => this.enumLookups.get() });
  protected readonly bracketTypes = computed(() => valueOr(this.enums, null)?.bracketTypes ?? []);

  /** The open form: null (closed), 'new', or the bracket being edited. */
  protected readonly editing = signal<Bracket | 'new' | null>(null);
  protected readonly editedBracket = computed(() => {
    const editing = this.editing();
    return editing === 'new' ? null : editing;
  });

  protected readonly brackets = rxResource({
    params: () => ({ page: this.page(), pageSize: PAGE_SIZE, search: this.search(), type: this.type() }),
    stream: ({ params }) => this.api.getPage(params),
  });

  protected onSearch(value: string): void {
    this.searchText.set(value);
    this.page.set(1);
  }

  protected onTypeChange(value: string): void {
    this.type.set(value as BracketType | '');
    this.page.set(1);
  }

  protected onSaved(): void {
    this.editing.set(null);
    this.brackets.reload();
  }

  protected async remove(bracket: Bracket): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: 'Delete bracket',
      message: `Delete "${bracket.name}"? A cap that employees use cannot be deleted.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) {
      return;
    }

    this.api.delete(bracket.id).subscribe({
      next: () => {
        this.notifications.success('Bracket deleted.');
        this.brackets.reload();
      },
      error: (error: unknown) => this.notifications.failure(error),
    });
  }
}
