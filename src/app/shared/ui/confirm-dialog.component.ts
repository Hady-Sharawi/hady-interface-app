import { Component, effect, ElementRef, inject, viewChild } from '@angular/core';
import { ConfirmService } from './confirm.service';

/**
 * The confirmation modal. A native <dialog> opened with showModal() traps the focus, closes on
 * Escape (the "cancel" event) and returns the focus to the button that opened it.
 */
@Component({
  selector: 'app-confirm-dialog',
  template: `
    <dialog #dialog aria-labelledby="confirm-title" aria-describedby="confirm-message" (cancel)="confirm.answer(false)">
      @if (confirm.request(); as request) {
        <h2 id="confirm-title">{{ request.title }}</h2>
        <p id="confirm-message">{{ request.message }}</p>
        <div class="actions">
          <button type="button" class="button danger" (click)="confirm.answer(true)">{{ request.confirmLabel }}</button>
          <button type="button" class="button secondary" (click)="confirm.answer(false)" autofocus>Cancel</button>
        </div>
      }
    </dialog>
  `,
  styles: `
    dialog {
      border: 1px solid var(--color-border);
      border-radius: var(--radius);
      padding: 1.5rem;
      max-width: 28rem;
    }
    dialog::backdrop {
      background: rgb(0 0 0 / 40%);
    }
  `,
})
export class ConfirmDialogComponent {
  protected readonly confirm = inject(ConfirmService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    // Open or close the native dialog whenever a question starts or ends.
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.confirm.request() && !element.open) {
        element.showModal();
      } else if (!this.confirm.request() && element.open) {
        element.close();
      }
    });
  }
}
