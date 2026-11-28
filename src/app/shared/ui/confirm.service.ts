import { Service, signal } from '@angular/core';

export interface ConfirmRequest {
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
}

/**
 * Asks the user to confirm a destructive action in an accessible modal (ConfirmDialogComponent,
 * a native <dialog> placed once in the app root):
 *
 *   if (await confirm.ask({ title: 'Delete department', message: '...', confirmLabel: 'Delete' })) { ... }
 */
@Service()
export class ConfirmService {
  private resolveAnswer: ((confirmed: boolean) => void) | null = null;
  private readonly currentRequest = signal<ConfirmRequest | null>(null);

  readonly request = this.currentRequest.asReadonly();

  ask(request: ConfirmRequest): Promise<boolean> {
    this.answer(false); // a second question cancels the first
    this.currentRequest.set(request);
    return new Promise((resolve) => (this.resolveAnswer = resolve));
  }

  answer(confirmed: boolean): void {
    this.resolveAnswer?.(confirmed);
    this.resolveAnswer = null;
    this.currentRequest.set(null);
  }
}
