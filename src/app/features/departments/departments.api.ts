import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../core/api/api-response.model';
import { apiUrl, unwrap } from '../../core/api/api-url';
import { Lookup } from '../../core/api/lookup.model';
import { PagedResult, PageQuery } from '../../core/api/paged-result.model';
import { toHttpParams } from '../../core/api/query-params';
import { Department, DepartmentRequest } from './department.model';

/** /api/departments (HR only). */
@Service()
export class DepartmentsApi {
  private readonly http = inject(HttpClient);
  private readonly url = apiUrl('departments');

  getPage(query: PageQuery): Observable<PagedResult<Department>> {
    return this.http
      .get<ApiResponse<PagedResult<Department>>>(this.url, { params: toHttpParams({ ...query }) })
      .pipe(unwrap());
  }

  getLookup(): Observable<Lookup[]> {
    return this.http.get<ApiResponse<Lookup[]>>(`${this.url}/lookup`).pipe(unwrap());
  }

  create(request: DepartmentRequest): Observable<Department> {
    return this.http.post<ApiResponse<Department>>(this.url, request).pipe(unwrap());
  }

  update(id: number, request: DepartmentRequest): Observable<Department> {
    return this.http.put<ApiResponse<Department>>(`${this.url}/${id}`, request).pipe(unwrap());
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
