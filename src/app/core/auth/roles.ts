/**
 * The application roles, named exactly as the backend's "Roles" configuration and the Keycloak
 * realm name them.
 */
export const Roles = {
  Hr: 'HR',
  Employee: 'Employee',
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];
