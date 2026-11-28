import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../core/api/api-response.model';
import { apiUrl, unwrap } from '../../core/api/api-url';
import { Lookup } from '../../core/api/lookup.model';
import { PagedResult } from '../../core/api/paged-result.model';
import { toHttpParams } from '../../core/api/query-params';
import { BracketType } from '../../shared/lookups/enum-lookups';
import { Bracket, BracketQuery, BracketRequest } from './bracket.model';

/** /api/brackets (HR only): the payroll configuration (tax bands and social insurance caps). */
@Service()
export class BracketsApi {
  private readonly http = inject(HttpClient);
  private readonly url = apiUrl('brackets');

  getPage(query: BracketQuery): Observable<PagedResult<Bracket>> {
    return this.http
      .get<ApiResponse<PagedResult<Bracket>>>(this.url, { params: toHttpParams({ ...query }) })
      .pipe(unwrap());
  }

  /** The employee form asks for type SocialInsuranceCap: only a cap can be assigned to an employee. */
  getLookup(type?: BracketType): Observable<Lookup[]> {
    return this.http
      .get<ApiResponse<Lookup[]>>(`${this.url}/lookup`, { params: toHttpParams({ type }) })
      .pipe(unwrap());
  }

  create(request: BracketRequest): Observable<Bracket> {
    return this.http.post<ApiResponse<Bracket>>(this.url, request).pipe(unwrap());
  }

  update(id: number, request: BracketRequest): Observable<Bracket> {
    return this.http.put<ApiResponse<Bracket>>(`${this.url}/${id}`, request).pipe(unwrap());
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
