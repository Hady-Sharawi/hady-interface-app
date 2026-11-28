import { Routes } from '@angular/router';

/** /me/... (the parent route in app.routes.ts lets any signed-in role in). */
export const ME_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'profile' },
  {
    path: 'profile',
    title: 'My profile',
    loadComponent: () => import('./my-profile.component').then((m) => m.MyProfileComponent),
  },
  {
    path: 'payslip',
    title: 'My payslip',
    loadComponent: () => import('./my-payslip.component').then((m) => m.MyPayslipComponent),
  },
];
