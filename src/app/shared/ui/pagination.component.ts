import { Component, computed, input, output } from '@angular/core';

/** Previous / next paging with the position ("Page 2 of 5, 43 items"). */
@Component({
  selector: 'app-pagination',
  template: `
    @if (totalCount() > 0) {
      <nav class="pagination" aria-label="Pages">
        <button type="button" class="button secondary small" [disabled]="page() <= 1" (click)="pageChange.emit(page() - 1)">
          Previous
        </button>
        <span aria-live="polite">Page {{ page() }} of {{ lastPage() }}, {{ totalCount() }} items</span>
        <button type="button" class="button secondary small" [disabled]="page() >= lastPage()" (click)="pageChange.emit(page() + 1)">
          Next
        </button>
      </nav>
    }
  `,
  styles: `
    .pagination {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      justify-content: flex-end;
      margin-top: 1rem;
    }
  `,
})
export class PaginationComponent {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly totalCount = input.required<number>();
  readonly pageChange = output<number>();

  protected readonly lastPage = computed(() => Math.max(1, this.totalPages()));
}
