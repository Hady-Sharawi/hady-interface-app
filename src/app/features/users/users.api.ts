import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../core/api/api-response.model';
import { apiUrl, unwrap } from '../../core/api/api-url';
import { PagedResult, PageQuery } from '../../core/api/paged-result.model';
import { toHttpParams } from '../../core/api/query-params';
import { CreateUserRequest, UpdateUserRequest, User } from './user.model';

/** /api/users (HR only): login accounts, managed in Keycloak through the backend. */
@Service()
export class UsersApi {
  private readonly http = inject(HttpClient);
  private readonly url = apiUrl('users');

  getPage(query: PageQuery): Observable<PagedResult<User>> {
    return this.http.get<ApiResponse<PagedResult<User>>>(this.url, { params: toHttpParams({ ...query }) }).pipe(unwrap());
  }

  /** The roles a login can get (HR and Employee). */
  getRoles(): Observable<string[]> {
    return this.http.get<ApiResponse<string[]>>(`${this.url}/roles`).pipe(unwrap());
  }

  getById(id: string): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.url}/${encodeURIComponent(id)}`).pipe(unwrap());
  }

  create(request: CreateUserRequest): Observable<User> {
    return this.http.post<ApiResponse<User>>(this.url, request).pipe(unwrap());
  }

  update(id: string, request: UpdateUserRequest): Observable<User> {
    return this.http.put<ApiResponse<User>>(`${this.url}/${encodeURIComponent(id)}`, request).pipe(unwrap());
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${encodeURIComponent(id)}`);
  }
}
