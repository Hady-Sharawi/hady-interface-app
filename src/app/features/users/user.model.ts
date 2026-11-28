/** Backend UserResponse: a login account in the identity provider (Keycloak). */
export interface User {
  /** The identity provider's user id (a GUID). */
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly enabled: boolean;
  /** HR or Employee; null when the account has no application role. */
  readonly role: string | null;
  /** The linked employee, when there is one. */
  readonly employeeId: number | null;
}

/** Backend CreateUserRequest. An Employee login must be linked to an employee. */
export interface CreateUserRequest {
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly password: string;
  readonly role: string;
  readonly employeeId: number | null;
}

/** Backend UpdateUserRequest (the role and the employee link are set at creation only). */
export interface UpdateUserRequest {
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly enabled: boolean;
}

/** Backend UserErrors limits. */
export const USER_LIMITS = {
  nameMaxLength: 100,
  passwordMinLength: 8,
  passwordMaxLength: 128,
} as const;
