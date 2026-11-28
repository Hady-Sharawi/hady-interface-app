import { Routes } from '@angular/router';

/** /employees/... (the parent route in app.routes.ts lets HR only in). */
export const EMPLOYEE_ROUTES: Routes = [
  {
    path: '',
    title: 'Employees',
    loadComponent: () => import('./employee-list.component').then((m) => m.EmployeeListComponent),
  },
  {
    path: 'new',
    title: 'New employee',
    loadComponent: () => import('./employee-form.component').then((m) => m.EmployeeFormComponent),
  },
  {
    path: ':id',
    title: 'Employee',
    loadComponent: () => import('./employee-detail.component').then((m) => m.EmployeeDetailComponent),
  },
  {
    path: ':id/edit',
    title: 'Edit employee',
    loadComponent: () => import('./employee-form.component').then((m) => m.EmployeeFormComponent),
  },
];
