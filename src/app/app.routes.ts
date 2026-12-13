import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((p) => p.Home) },

  {
    path: 'auth',
    children: [
      {
        path: 'register',
        loadComponent: () => import('./pages/auth/register/register').then((p) => p.Register),
      },
      {
        path: 'verify-email',
        loadComponent: () => import('./pages/auth/verify-email/verify-email').then((m) => m.VerifyEmail),
      },
    ],
  },

  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((p) => p.NotFound),
  },
];
