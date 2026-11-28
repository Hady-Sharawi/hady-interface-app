import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../core/api/api-response.model';
import { apiUrl, unwrap } from '../../core/api/api-url';
import { EmployeeStatus } from '../../shared/lookups/enum-lookups';

/**
 * Backend MyProfileResponse: the signed-in user's own employee record. Related records come as
 * names, because the Employee role cannot call the HR lookups.
 */
export interface MyProfile {
  readonly employeeId: number;
  readonly fullName: string;
  readonly email: string;
  readonly jobTitle: string;
  readonly departmentName: string;
  /** yyyy-MM-dd */
  readonly hireDate: string;
  readonly baseSalary: number;
  readonly status: EmployeeStatus;
  readonly socialInsuranceCap: string | null;
  readonly socialInsurancePercentage: number;
  readonly allowances: readonly string[];
}

/**
 * /api/me: the signed-in user's own record. There is no id in these URLs: the backend finds the
 * employee from the login cookie, so nobody can ask for someone else's data here.
 */
@Service()
export class MeApi {
  private readonly http = inject(HttpClient);

  getProfile(): Observable<MyProfile> {
    return this.http.get<ApiResponse<MyProfile>>(apiUrl('me/profile')).pipe(unwrap());
  }

  /** The only change an employee may make to its own record. Any other field is rejected by the backend. */
  rename(fullName: string): Observable<MyProfile> {
    return this.http.put<ApiResponse<MyProfile>>(apiUrl('me/profile'), { fullName }).pipe(unwrap());
  }
}
