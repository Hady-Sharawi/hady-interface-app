import { HttpErrorResponse } from '@angular/common/http';
import { ApiError, isApiResponse } from './api-response.model';

/**
 * A failed request, ready for the UI:
 * - fieldErrors: shown under the matching form field;
 * - messages: shown in the form alert or a toast (errors that belong to no field).
 */
export interface ApiFailure {
  readonly status: number;
  readonly fieldErrors: readonly FieldError[];
  readonly messages: readonly string[];
  readonly traceId: string | null;
}

export interface FieldError {
  readonly field: string;
  readonly message: string;
}

/** Messages for failures whose body is not the backend's ApiResponse (network, proxy, crash). */
export const FALLBACK_MESSAGES = {
  network: 'The server cannot be reached. Check your connection and try again.',
  unauthorized: 'Your session has ended. Please sign in again.',
  forbidden: 'You do not have permission to do this.',
  notFound: 'The requested record was not found.',
  server: 'Something went wrong on the server. Please try again later.',
  unknown: 'The request could not be completed. Please try again.',
} as const;

/** Turns any error from an HttpClient call into an ApiFailure. */
export function toApiFailure(error: unknown): ApiFailure {
  if (!(error instanceof HttpErrorResponse)) {
    return failure(0, [], [FALLBACK_MESSAGES.unknown], null);
  }

  if (error.status === 0) {
    return failure(0, [], [FALLBACK_MESSAGES.network], null);
  }

  const body: unknown = error.error;
  if (isApiResponse(body) && body.errors.length > 0) {
    return fromApiErrors(error.status, body.errors, body.traceId);
  }

  return failure(error.status, [], [fallbackMessage(error.status)], null);
}

/**
 * 401 and 403 are already answered by the auth-error interceptor (redirect to login, or a
 * "no permission" toast), so components do not show them a second time.
 */
export function isHandledGlobally(failure: ApiFailure): boolean {
  return failure.status === 401 || failure.status === 403;
}

/** Every message of a failure in one list (for a toast). */
export function allMessages(failure: ApiFailure): string[] {
  return [...failure.messages, ...failure.fieldErrors.map((error) => error.message)];
}

function fromApiErrors(status: number, errors: readonly ApiError[], traceId: string): ApiFailure {
  const fieldErrors: FieldError[] = [];
  const messages: string[] = [];
  for (const error of errors) {
    if (error.field) {
      fieldErrors.push({ field: error.field, message: error.message });
    } else {
      messages.push(error.message);
    }
  }

  return failure(status, fieldErrors, messages, traceId);
}

function fallbackMessage(status: number): string {
  if (status === 401) return FALLBACK_MESSAGES.unauthorized;
  if (status === 403) return FALLBACK_MESSAGES.forbidden;
  if (status === 404) return FALLBACK_MESSAGES.notFound;
  if (status >= 500) return FALLBACK_MESSAGES.server;
  return FALLBACK_MESSAGES.unknown;
}

function failure(
  status: number,
  fieldErrors: readonly FieldError[],
  messages: readonly string[],
  traceId: string | null,
): ApiFailure {
  return { status, fieldErrors, messages, traceId };
}
