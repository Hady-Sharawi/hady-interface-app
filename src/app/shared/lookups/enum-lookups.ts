import { HttpClient } from '@angular/common/http';
import { inject, Pipe, PipeTransform, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../core/api/api-response.model';
import { apiUrl, unwrap } from '../../core/api/api-url';

/** Enum values exactly as the backend sends and accepts them. */
export type AllowanceType = 'FixedAmount' | 'Percentage';
export type BracketType = 'TaxBracket' | 'SocialInsuranceCap';
export type EmployeeStatus = 'Active' | 'Inactive';

/** GET /api/lookups/enums (backend EnumLookupsResponse). */
export interface EnumLookups {
  readonly allowanceTypes: readonly AllowanceType[];
  readonly bracketTypes: readonly BracketType[];
  readonly employeeStatuses: readonly EmployeeStatus[];
}

/** The fixed choices of the forms, read from the backend so they always match its enums. HR only. */
@Service()
export class EnumLookupsApi {
  private readonly http = inject(HttpClient);

  get(): Observable<EnumLookups> {
    return this.http.get<ApiResponse<EnumLookups>>(apiUrl('lookups/enums')).pipe(unwrap());
  }
}

/** Shows an enum value as words: "SocialInsuranceCap" becomes "Social insurance cap". */
export function enumLabel(value: string): string {
  const words = value.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

@Pipe({ name: 'enumLabel' })
export class EnumLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return value ? enumLabel(value) : '';
  }
}
