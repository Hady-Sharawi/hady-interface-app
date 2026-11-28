import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../core/api/api-response.model';
import { apiUrl, unwrap } from '../../core/api/api-url';
import { toHttpParams } from '../../core/api/query-params';
import { Payslip } from './payslip.model';

/** The two payslip endpoints: any employee's (HR) and the signed-in user's own. */
@Service()
export class PayslipApi {
  private readonly http = inject(HttpClient);

  /** GET /api/employees/{id}/payslip?month=yyyy-MM (HR only). */
  getForEmployee(employeeId: number, month: string): Observable<Payslip> {
    return this.http
      .get<ApiResponse<Payslip>>(apiUrl(`employees/${employeeId}/payslip`), { params: toHttpParams({ month }) })
      .pipe(unwrap());
  }

  /** GET /api/me/payslip?month=yyyy-MM (the employee linked to the login). */
  getMine(month: string): Observable<Payslip> {
    return this.http.get<ApiResponse<Payslip>>(apiUrl('me/payslip'), { params: toHttpParams({ month }) }).pipe(unwrap());
  }
}
