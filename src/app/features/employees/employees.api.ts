import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../core/api/api-response.model';
import { apiUrl, unwrap } from '../../core/api/api-url';
import { Lookup } from '../../core/api/lookup.model';
import { PagedResult } from '../../core/api/paged-result.model';
import { toHttpParams } from '../../core/api/query-params';
import { Employee, EmployeeQuery, EmployeeRequest } from './employee.model';

/** /api/employees (HR only). */
@Service()
export class EmployeesApi {
  private readonly http = inject(HttpClient);
  private readonly url = apiUrl('employees');

  getPage(query: EmployeeQuery): Observable<PagedResult<Employee>> {
    return this.http
      .get<ApiResponse<PagedResult<Employee>>>(this.url, { params: toHttpParams({ ...query }) })
      .pipe(unwrap());
  }

  /** withoutLogin: only employees that have no login yet (the user form's dropdown). */
  getLookup(withoutLogin = false): Observable<Lookup[]> {
    return this.http
      .get<ApiResponse<Lookup[]>>(`${this.url}/lookup`, { params: toHttpParams({ withoutLogin: withoutLogin || null }) })
      .pipe(unwrap());
  }

  getById(id: number): Observable<Employee> {
    return this.http.get<ApiResponse<Employee>>(`${this.url}/${id}`).pipe(unwrap());
  }

  create(request: EmployeeRequest): Observable<Employee> {
    return this.http.post<ApiResponse<Employee>>(this.url, request).pipe(unwrap());
  }

  update(id: number, request: EmployeeRequest): Observable<Employee> {
    return this.http.put<ApiResponse<Employee>>(`${this.url}/${id}`, request).pipe(unwrap());
  }

  activate(id: number): Observable<Employee> {
    return this.http.post<ApiResponse<Employee>>(`${this.url}/${id}/activate`, null).pipe(unwrap());
  }

  deactivate(id: number): Observable<Employee> {
    return this.http.post<ApiResponse<Employee>>(`${this.url}/${id}/deactivate`, null).pipe(unwrap());
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
