/** One error of an API response. `field` is the camelCase request field, when there is one. */
export interface ApiError {
  readonly code: string;
  readonly message: string;
  readonly field: string | null;
}

/** The one response shape of the backend, for successes and failures alike. */
export interface ApiResponse<T> {
  readonly success: boolean;
  readonly data: T | null;
  readonly errors: readonly ApiError[];
  readonly traceId: string;
}

/** True when a value has the backend's response shape. */
export function isApiResponse(value: unknown): value is ApiResponse<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    'errors' in value &&
    Array.isArray((value as { errors: unknown }).errors)
  );
}
