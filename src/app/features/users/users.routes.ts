import { Routes } from '@angular/router';

/** /users/... (the parent route in app.routes.ts lets HR only in). */
export const USER_ROUTES: Routes = [
  {
    path: '',
    title: 'Users',
    loadComponent: () => import('./user-list.component').then((m) => m.UserListComponent),
  },
  {
    path: 'new',
    title: 'New user',
    loadComponent: () => import('./user-create.component').then((m) => m.UserCreateComponent),
  },
  {
    path: ':id/edit',
    title: 'Edit user',
    loadComponent: () => import('./user-edit.component').then((m) => m.UserEditComponent),
  },
];
