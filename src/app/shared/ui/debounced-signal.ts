import { Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';

/** The wait after the last key press before a search box asks the API. */
export const SEARCH_DEBOUNCE_MS = 300;

/**
 * A signal that follows `source` but only after it has stopped changing for `ms` milliseconds
 * (so a search box sends one request, not one per key). Call it in a field initializer
 * (it needs an injection context).
 */
export function debouncedSignal(source: Signal<string>, ms = SEARCH_DEBOUNCE_MS): Signal<string> {
  return toSignal(toObservable(source).pipe(debounceTime(ms), distinctUntilChanged()), { initialValue: source() });
}
