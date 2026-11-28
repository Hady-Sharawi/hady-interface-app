import { Service, signal } from '@angular/core';

export type NotificationKind = 'success' | 'error';

export interface Notification {
  readonly id: number;
  readonly kind: NotificationKind;
  readonly message: string;
}

/** How long a toast stays on screen. Errors stay longer so they can be read. */
const DISMISS_AFTER_MS: Record<NotificationKind, number> = { success: 4000, error: 8000 };

/** Short messages after an action ("Department created", "Department is in use"). */
@Service()
export class NotificationService {
  private nextId = 1;
  private readonly items = signal<readonly Notification[]>([]);

  /** The toasts currently shown, newest last. */
  readonly notifications = this.items.asReadonly();

  success(message: string): void {
    this.add('success', message);
  }

  /** Shows one toast per message. */
  error(messages: string | readonly string[]): void {
    const list = typeof messages === 'string' ? [messages] : messages;
    list.forEach((message) => this.add('error', message));
  }

  dismiss(id: number): void {
    this.items.update((items) => items.filter((item) => item.id !== id));
  }

  private add(kind: NotificationKind, message: string): void {
    const id = this.nextId++;
    this.items.update((items) => [...items, { id, kind, message }]);
    setTimeout(() => this.dismiss(id), DISMISS_AFTER_MS[kind]);
  }
}
