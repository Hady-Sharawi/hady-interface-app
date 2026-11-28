import { email, max, maxLength, min, required, SchemaPathTree, validate } from '@angular/forms/signals';
import { greaterThanZero, notInFuture, twoDecimals } from '../../shared/forms/validators';
import { Employee, EMPLOYEE_LIMITS, EmployeeRequest } from './employee.model';

/**
 * The employee form's values. Selects hold strings ('' means "none chosen"); numbers are
 * number | null so an empty input is "missing", not 0.
 */
export interface EmployeeFormModel {
  fullName: string;
  email: string;
  jobTitle: string;
  departmentId: string;
  hireDate: string;
  baseSalary: number | null;
  socialInsurancePercentage: number | null;
  bracketId: string;
  allowanceIds: number[];
}

export function toFormModel(employee: Employee | undefined): EmployeeFormModel {
  return {
    fullName: employee?.fullName ?? '',
    email: employee?.email ?? '',
    jobTitle: employee?.jobTitle ?? '',
    departmentId: employee ? String(employee.departmentId) : '',
    hireDate: employee?.hireDate ?? '',
    baseSalary: employee?.baseSalary ?? null,
    socialInsurancePercentage: employee?.socialInsurancePercentage ?? null,
    bracketId: employee?.bracketId ? String(employee.bracketId) : '',
    allowanceIds: employee ? [...employee.allowanceIds] : [],
  };
}

/** Called only after the rules passed, so every required value is present. */
export function toRequest(model: EmployeeFormModel): EmployeeRequest {
  return {
    fullName: model.fullName.trim(),
    email: model.email.trim(),
    jobTitle: model.jobTitle.trim(),
    departmentId: Number(model.departmentId),
    hireDate: model.hireDate,
    baseSalary: model.baseSalary as number,
    socialInsurancePercentage: model.socialInsurancePercentage as number,
    bracketId: model.bracketId === '' ? null : Number(model.bracketId),
    allowanceIds: model.allowanceIds,
  };
}

/** The backend's employee validator rules and messages, as a Signal Forms schema. */
export function employeeSchema(path: SchemaPathTree<EmployeeFormModel>): void {
  required(path.fullName, { message: 'Full name is required.' });
  maxLength(path.fullName, EMPLOYEE_LIMITS.fullNameMaxLength, {
    message: `Full name must not exceed ${EMPLOYEE_LIMITS.fullNameMaxLength} characters.`,
  });

  required(path.email, { message: 'Email is required.' });
  maxLength(path.email, EMPLOYEE_LIMITS.emailMaxLength, {
    message: `Email must not exceed ${EMPLOYEE_LIMITS.emailMaxLength} characters.`,
  });
  email(path.email, { message: 'Email is not a valid email address.' });

  required(path.jobTitle, { message: 'Job title is required.' });
  maxLength(path.jobTitle, EMPLOYEE_LIMITS.jobTitleMaxLength, {
    message: `Job title must not exceed ${EMPLOYEE_LIMITS.jobTitleMaxLength} characters.`,
  });

  required(path.departmentId, { message: 'Department is required.' });

  required(path.hireDate, { message: 'Hire date is required.' });
  notInFuture(path.hireDate, 'Hire date cannot be in the future.');

  required(path.baseSalary, { message: 'Base monthly salary is required.' });
  greaterThanZero(path.baseSalary, 'Base monthly salary must be greater than 0.');
  twoDecimals(path.baseSalary, 'Base monthly salary can have at most 2 decimal places.');

  required(path.socialInsurancePercentage, {
    message: 'Social insurance percentage is required (use 0 with a social insurance cap).',
  });
  min(path.socialInsurancePercentage, 0, { message: 'Social insurance percentage must be between 0 and 100.' });
  max(path.socialInsurancePercentage, 100, { message: 'Social insurance percentage must be between 0 and 100.' });
  twoDecimals(path.socialInsurancePercentage, 'Social insurance percentage can have at most 2 decimal places.');

  // Never no social insurance at all: a percentage of 0 needs a cap (its rate is used).
  validate(path.bracketId, ({ value, valueOf }) =>
    valueOf(path.socialInsurancePercentage) === 0 && value() === ''
      ? { kind: 'capRequired', message: 'A social insurance percentage of 0 needs a social insurance cap.' }
      : null,
  );
}
