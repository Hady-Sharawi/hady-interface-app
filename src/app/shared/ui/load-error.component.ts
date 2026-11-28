import { Component, computed, input, output } from '@angular/core';
import { allMessages, isHandledGlobally, toApiFailure } from '../../core/api/api-failure';

/** The error state of a page that failed to load, with a retry button. */
@Component({
  selector: 'app-load-error',
  template: `
    @if (messages().length > 0) {
      <div class="alert error" role="alert">
        <p>{{ messages().join(' ') }}</p>
        <button type="button" class="button secondary small" (click)="retry.emit()">Try again</button>
      </div>
    }
  `,
})
export class LoadErrorComponent {
  /** The error of a resource (for example list.error()); nothing is shown when it is empty. */
  readonly error = input<unknown>();
  readonly retry = output<void>();

  protected readonly messages = computed(() => {
    const error = this.error();
    if (!error) {
      return [];
    }

    const failure = toApiFailure(error);
    return isHandledGlobally(failure) ? [] : allMessages(failure);
  });
}
