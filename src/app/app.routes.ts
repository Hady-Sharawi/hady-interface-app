import { Routes } from '@angular/router';
import { authGuard, guestGuard, homeRedirectGuard, roleGuard } from './core/auth/auth.guards';
import { Roles } from './core/auth/roles';

/**
 * Every page is lazy loaded. authGuard protects the signed-in layout; each feature adds a
 * roleGuard (canMatch). The guards are for the user experience; the backend checks every request.
 */
export const routes: Routes = [
  {
    path: 'login',
    title: 'Sign in',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', canActivate: [homeRedirectGuard], children: [] },
      {
        path: 'dashboard',
        title: 'Dashboard',
        canMatch: [roleGuard(Roles.Hr)],
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'departments',
        title: 'Departments',
        canMatch: [roleGuard(Roles.Hr)],
        loadComponent: () => import('./features/departments/department-list.component').then((m) => m.DepartmentListComponent),
      },
      {
        path: 'allowances',
        title: 'Allowances',
        canMatch: [roleGuard(Roles.Hr)],
        loadComponent: () => import('./features/allowances/allowance-list.component').then((m) => m.AllowanceListComponent),
      },
      {
        path: 'brackets',
        title: 'Brackets',
        canMatch: [roleGuard(Roles.Hr)],
        loadComponent: () => import('./features/brackets/bracket-list.component').then((m) => m.BracketListComponent),
      },
      {
        path: 'employees',
        canMatch: [roleGuard(Roles.Hr)],
        loadChildren: () => import('./features/employees/employees.routes').then((m) => m.EMPLOYEE_ROUTES),
      },
      {
        path: 'users',
        canMatch: [roleGuard(Roles.Hr)],
        loadChildren: () => import('./features/users/users.routes').then((m) => m.USER_ROUTES),
      },
      {
        path: 'me',
        canMatch: [roleGuard(Roles.Hr, Roles.Employee)],
        loadChildren: () => import('./features/me/me.routes').then((m) => m.ME_ROUTES),
      },
      {
        path: 'forbidden',
        title: 'Access denied',
        loadComponent: () => import('./features/errors/forbidden.component').then((m) => m.ForbiddenComponent),
      },
      {
        path: '**',
        title: 'Page not found',
        loadComponent: () => import('./features/errors/not-found.component').then((m) => m.NotFoundComponent),
      },
    ],
  },
];
