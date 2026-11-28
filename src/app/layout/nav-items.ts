import { Role, Roles } from '../core/auth/roles';

export interface NavItem {
  readonly label: string;
  readonly path: string;
  /** The roles that see the link; they match the roleGuard of the route. */
  readonly roles: readonly Role[];
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', roles: [Roles.Hr] },
  { label: 'Employees', path: '/employees', roles: [Roles.Hr] },
  { label: 'Departments', path: '/departments', roles: [Roles.Hr] },
  { label: 'Allowances', path: '/allowances', roles: [Roles.Hr] },
  { label: 'Brackets', path: '/brackets', roles: [Roles.Hr] },
  { label: 'Users', path: '/users', roles: [Roles.Hr] },
  { label: 'My profile', path: '/me/profile', roles: [Roles.Hr, Roles.Employee] },
  { label: 'My payslip', path: '/me/payslip', roles: [Roles.Hr, Roles.Employee] },
];
