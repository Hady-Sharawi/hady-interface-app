import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../core/api/api-response.model';
import { apiUrl, unwrap } from '../../core/api/api-url';
import { Lookup } from '../../core/api/lookup.model';
import { PagedResult, PageQuery } from '../../core/api/paged-result.model';
import { toHttpParams } from '../../core/api/query-params';
import { Allowance, AllowanceRequest } from './allowance.model';

/** /api/allowances (HR only). */
@Service()
export class AllowancesApi {
  private readonly http = inject(HttpClient);
  private readonly url = apiUrl('allowances');

  getPage(query: PageQuery): Observable<PagedResult<Allowance>> {
    return this.http
      .get<ApiResponse<PagedResult<Allowance>>>(this.url, { params: toHttpParams({ ...query }) })
      .pipe(unwrap());
  }

  getLookup(): Observable<Lookup[]> {
    return this.http.get<ApiResponse<Lookup[]>>(`${this.url}/lookup`).pipe(unwrap());
  }

  create(request: AllowanceRequest): Observable<Allowance> {
    return this.http.post<ApiResponse<Allowance>>(this.url, request).pipe(unwrap());
  }

  update(id: number, request: AllowanceRequest): Observable<Allowance> {
    return this.http.put<ApiResponse<Allowance>>(`${this.url}/${id}`, request).pipe(unwrap());
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
