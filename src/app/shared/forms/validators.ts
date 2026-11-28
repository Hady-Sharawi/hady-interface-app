import { SchemaPath, validate } from '@angular/forms/signals';

/*
 * Custom rules for the form schemas. They match the backend validators, so the user sees the same
 * rule (and the same message) before the request is sent.
 */

/** True when a number has no more than 2 digits after the decimal point (backend decimal(18,2)). */
export function hasAtMostTwoDecimals(value: number): boolean {
  return /^-?\d+(\.\d{1,2})?$/.test(String(value));
}

/** Today as yyyy-MM-dd in local time (the format of <input type="date"> and the backend's DateOnly). */
export function todayIsoDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** A number field may have at most 2 decimal places. Empty values are left to required(). */
export function twoDecimals(path: SchemaPath<number | null>, message: string): void {
  validate(path, ({ value }) => {
    const current = value();
    return current !== null && !hasAtMostTwoDecimals(current) ? { kind: 'twoDecimals', message } : null;
  });
}

/** A number field must be greater than 0 (Angular's min() allows the bound itself). */
export function greaterThanZero(path: SchemaPath<number | null>, message: string): void {
  validate(path, ({ value }) => {
    const current = value();
    return current !== null && current <= 0 ? { kind: 'greaterThanZero', message } : null;
  });
}

/** A yyyy-MM-dd date field may not be later than today. */
export function notInFuture(path: SchemaPath<string>, message: string): void {
  validate(path, ({ value }) => {
    const current = value();
    // yyyy-MM-dd strings sort like dates, so a string comparison is enough.
    return current !== '' && current > todayIsoDate() ? { kind: 'notInFuture', message } : null;
  });
}
