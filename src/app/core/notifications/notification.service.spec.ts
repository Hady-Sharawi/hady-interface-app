import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('shows a toast per message and dismisses it after a while', () => {
    const service = TestBed.inject(NotificationService);

    service.error(['First', 'Second']);
    service.success('Saved');

    expect(service.notifications().map((toast) => toast.message)).toEqual(['First', 'Second', 'Saved']);

    vi.advanceTimersByTime(4000);
    expect(service.notifications().map((toast) => toast.kind)).toEqual(['error', 'error']);

    vi.advanceTimersByTime(4000);
    expect(service.notifications()).toEqual([]);
  });

  it('dismisses a toast on request', () => {
    const service = TestBed.inject(NotificationService);
    service.success('Saved');

    service.dismiss(service.notifications()[0].id);

    expect(service.notifications()).toEqual([]);
  });
});
