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
        loadComponent: () =>
          import('./pages/auth/verify-email/verify-email').then((m) => m.VerifyEmail),
      },
      {
        path: 'login',
        loadComponent: () => import('./pages/auth/login/login').then((p) => p.Login),
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./pages/auth/forgot-password/forgot-password').then((p) => p.ForgotPassword),
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./pages/auth/reset-password/reset-password').then((p) => p.ResetPassword),
      },
    ],
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile').then((p) => p.Profile),
  },
  { path: 'hotels', loadComponent: () => import('./pages/hotels/hotels').then((p) => p.Hotels) },
  {
    path: 'hotels/:id',
    loadComponent: () =>
      import('./pages/hotels/hotel-details/hotel-details').then((p) => p.HotelDetails),
  },

  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((p) => p.NotFound),
  },
];
