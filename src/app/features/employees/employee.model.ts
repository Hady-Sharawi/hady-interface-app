import { PageQuery } from '../../core/api/paged-result.model';
import { EmployeeStatus } from '../../shared/lookups/enum-lookups';

/** Backend EmployeeResponse. Related records are Ids; the lookups give their names. */
export interface Employee {
  readonly id: number;
  readonly fullName: string;
  readonly email: string;
  readonly jobTitle: string;
  readonly departmentId: number;
  /** yyyy-MM-dd */
  readonly hireDate: string;
  readonly baseSalary: number;
  readonly status: EmployeeStatus;
  /** The assigned social insurance cap, if any. */
  readonly bracketId: number | null;
  readonly socialInsurancePercentage: number;
  readonly allowanceIds: readonly number[];
}

/** Backend CreateEmployeeRequest / UpdateEmployeeRequest (the status is not part of it). */
export interface EmployeeRequest {
  readonly fullName: string;
  readonly email: string;
  readonly jobTitle: string;
  readonly departmentId: number;
  readonly hireDate: string;
  readonly baseSalary: number;
  readonly socialInsurancePercentage: number;
  readonly bracketId: number | null;
  readonly allowanceIds: readonly number[];
}

/** Backend GetEmployeesRequest. */
export interface EmployeeQuery extends PageQuery {
  readonly departmentId?: number | null;
  readonly status?: EmployeeStatus | '';
}

/** Backend Employee and Email limits. */
export const EMPLOYEE_LIMITS = {
  fullNameMaxLength: 100,
  jobTitleMaxLength: 100,
  emailMaxLength: 256,
} as const;
