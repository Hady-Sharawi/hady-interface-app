import { Routes } from '@angular/router';
import { authGuard, guestGuard, homeRedirectGuard } from './core/auth/auth.guards';

/** Every page is lazy loaded; the guards decide who may open it (the backend checks again). */
export const routes: Routes = [
  {
    path: 'login',
    title: 'Sign in',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    pathMatch: 'full',
    canActivate: [authGuard, homeRedirectGuard],
    children: [],
  },
  { path: '**', redirectTo: '' },
];
