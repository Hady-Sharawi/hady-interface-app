import { map, OperatorFunction } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from './api-response.model';

/** The full URL of a backend endpoint, for example apiUrl('departments/lookup'). */
export function apiUrl(path: string): string {
  return `${environment.apiBaseUrl}/${path}`;
}

/** True for requests that go to the backend API (and so need its cookie). */
export function isApiRequest(url: string): boolean {
  return url === environment.apiBaseUrl || url.startsWith(`${environment.apiBaseUrl}/`);
}

/**
 * Takes `data` out of a successful ApiResponse. Failures never reach this operator: HttpClient
 * turns every non-2xx answer into an HttpErrorResponse, which components map with toApiFailure().
 */
export function unwrap<T>(): OperatorFunction<ApiResponse<T>, T> {
  return map((response) => response.data as T);
}
