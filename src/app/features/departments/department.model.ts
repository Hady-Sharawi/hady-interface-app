/** Backend DepartmentResponse. */
export interface Department {
  readonly id: number;
  readonly name: string;
}

/** Backend CreateDepartmentRequest / UpdateDepartmentRequest. */
export interface DepartmentRequest {
  readonly name: string;
}

/** Backend Department.NameMaxLength. */
export const DEPARTMENT_NAME_MAX_LENGTH = 100;
