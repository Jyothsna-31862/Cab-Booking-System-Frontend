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

  const shouldAttach =
    !!token &&
    (req.url.startsWith('http://localhost:8081/') ||
      req.url.startsWith('http://localhost:8082/') ||
      req.url.startsWith('http://localhost:8083/') ||
      req.url.startsWith('http://localhost:8084/') ||
      req.url.startsWith('http://localhost:8085/') ||
      req.url.startsWith('http://localhost:8086/'));

  const authReq = shouldAttach
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err) => {
      if (err.status === 401) {
        try {
          authService.logout();
        } catch {}
        router.navigate(['/auth/login']);
      }
      return throwError(() => err);
    })
  );
};
