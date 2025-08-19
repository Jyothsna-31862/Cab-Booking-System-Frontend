import { Routes } from '@angular/router';
import { AuthPortal } from './auth/auth-portal/auth-portal';
import { Main } from './pages/main/main';
import { AuthGuard } from './services/auth-guard';
import { LoggedInGuard } from './services/logged-in-guard';
import { LandingPage } from './pages/home/landing-page/landing-page';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'auth',
    component: AuthPortal,
    canActivate: [LoggedInGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./auth/login/login').then((m) => m.Login),
      },
      {
        path: 'register-user',
        loadComponent: () =>
          import('./auth/register-user/register-user').then(
            (m) => m.RegisterUser
          ),
      },
      {
        path: 'register-driver',
        loadComponent: () =>
          import('./auth/register-driver/register-driver').then(
            (m) => m.RegisterDriver
          ),
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./auth/forgot-password/forgot-password').then(
            (m) => m.ForgotPassword
          ),
      },
    ],
  },
  {
    path: 'home',
    component: LandingPage,
  },
  {
    path: 'user',
    component: Main,
    canActivate: [AuthGuard],
    data: { role: 'user' },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./user/home/user-portal/user-portal').then(
            (m) => m.UserPortal
          ),
      },
      {
        path: 'ride-confirmation',
        loadComponent: () =>
          import('./user/confirmation/ride-portal/ride-portal').then(
            (m) => m.RidePortal
          ),
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('./user/bookings/bookings-portal/bookings-portal').then(
            (m) => m.BookingsPortal
          ),
      },
      {
        path: 'rating',
        loadComponent: () =>
          import('./user/rating/rating').then((m) => m.Rating),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('./user/payments/payment-portal/payment-portal').then(
            (m) => m.PaymentPortal
          ),
        children: [
          { path: '', redirectTo: 'card', pathMatch: 'full' },
          {
            path: 'card',
            loadComponent: () =>
              import('./user/payments/payment-form/payment-form').then(
                (m) => m.PaymentForm
              ),
          },
          {
            path: 'upi-cash',
            loadComponent: () =>
              import('./user/payments/payment-upi/payment-upi').then(
                (m) => m.PaymentUpi
              ),
          },
          {
            path: 'receipt',
            loadComponent: () =>
              import('./user/payments/success-card/success-card').then(
                (m) => m.SuccessCard
              ),
          },
        ],
      },
    ],
  },
  {
    path: 'user-profile',
    canActivate: [AuthGuard],
    data: { role: 'user' },
    loadComponent: () =>
      import('./user/user-profile/user-profile').then((m) => m.UserProfile),
  },
  {
    path: 'driver',
    component: Main,
    canActivate: [AuthGuard],
    data: { role: 'driver' },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./driver/home/driver-portal/driver-portal').then(
            (m) => m.DriverPortal
          ),
      },
      {
        path: 'ride-confirmation',
        loadComponent: () =>
          import('./driver/confirmation/drive-portal/drive-portal').then(
            (m) => m.DrivePortal
          ),
      },
      {
        path: 'ride-requests',
        loadComponent: () =>
          import('./driver/ridereq/ridereq').then((m) => m.Ridereq),
      },
      {
        path: 'ride-history',
        loadComponent: () =>
          import('./driver/history/history-page/history-page').then(
            (m) => m.HistoryPage
          ),
      },
      {
        path: 'earnings',
        loadComponent: () =>
          import('./driver/earnings/earnings').then((m) => m.Earnings),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./driver/profile/profile').then((m) => m.Profile),
      },
    ],
  },
  {
    path: 'page-not-found',
    loadComponent: () =>
      import('./pages/page-not-found/page-not-found').then(
        (m) => m.PageNotFound
      ),
  },
  {
    path: '**',
    redirectTo: '/page-not-found',
  },
];
