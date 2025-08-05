import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth-service';
import { Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class LoggedInGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): Observable<boolean | UrlTree> {
    return combineLatest([
      this.authService.isLoggedIn$,
      this.authService.userRole$,
    ]).pipe(
      take(1),
      map(([isLoggedIn, role]) => {
        if (isLoggedIn) {
          console.log(
            'User is already logged in, redirecting based on role',
            role
          );
          switch (role) {
            case 'user':
              return this.router.parseUrl('/user');
            case 'driver':
              return this.router.parseUrl('/driver');
            default:
              return this.router.parseUrl('/auth/login');
          }
        }
        return true;
      })
    );
  }
}
