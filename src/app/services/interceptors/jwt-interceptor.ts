import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../auth-service';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const router = inject(Router);
  const authService = inject(AuthService);

  const isAuthEndpoint =
    req.url.includes('/api/auth/login') ||
    req.url.includes('/api/auth/register-user') ||
    req.url.includes('/api/auth/register-driver');

  if (!isPlatformBrowser(platformId) || isAuthEndpoint) {
    return next(req);
  }

  let token = '';
  try {
    token = localStorage.getItem('token') || '';
  } catch {}

  const shouldAttach = !!token && req.url.startsWith('http://localhost:8088/');

  const authReq = shouldAttach
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err) => {
      if (err.status === 401) {
        // Check if it's a critical auth endpoint that should trigger logout
        const isCriticalAuth =
          req.url.includes('/api/auth/') ||
          req.url.includes('/api/user/profile') ||
          req.url.includes('/api/driver/profile');

        if (isCriticalAuth) {
          try {
            authService.logout();
          } catch {}
          router.navigate(['/auth/login']);
        }
      }
      return throwError(() => err);
    })
  );
};
