import { HttpParams } from '@angular/common/http';

export type QueryValue = string | number | boolean | null | undefined;

/**
 * Builds query parameters and skips empty values, so an unused filter is not sent
 * (the backend treats a missing filter as "no filter").
 */
export function toHttpParams(query: Readonly<Record<string, QueryValue>>): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined) {
      continue;
    }

    const text = String(value).trim();
    if (text !== '') {
      params = params.set(key, text);
    }
  }

  return params;
}
