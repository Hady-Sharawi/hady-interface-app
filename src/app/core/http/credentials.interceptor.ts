import { HttpInterceptorFn } from '@angular/common/http';
import { isApiRequest } from '../api/api-url';

/**
 * Sends the session cookie with every API call, and only with API calls. With the dev proxy the
 * API is same-origin anyway; withCredentials also covers a deployment where it is not.
 */
export const credentialsInterceptor: HttpInterceptorFn = (request, next) =>
  next(isApiRequest(request.url) ? request.clone({ withCredentials: true }) : request);
