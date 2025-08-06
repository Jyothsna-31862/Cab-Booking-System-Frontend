import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';
import { filter, catchError, switchMap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { User } from '../models/user';
import { Driver } from '../models/driver';
import { UserService } from './user-service';
import { ResponseStatus } from '../models/response-status';
import { DriverService } from './driver-service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  private userRoleSubject = new BehaviorSubject<string>('');
  private isLoginPageSubject = new BehaviorSubject<boolean>(false);

  userUrl = 'http://localhost:3000/users';
  driverUrl = 'http://localhost:3000/drivers';

  isLoggedIn$ = this.isLoggedInSubject.asObservable();
  userRole$ = this.userRoleSubject.asObservable();
  isLoginPage$ = this.isLoginPageSubject.asObservable();

  constructor(
    private router: Router,
    private http: HttpClient,
    private userService: UserService,
    private driverService: DriverService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.restoreSession();
    }

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const url = event.urlAfterRedirects || event.url;
        this.isLoginPageSubject.next(url.includes('login'));
      });
  }

  restoreSession() {
    const role = localStorage.getItem('role');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    this.isLoggedInSubject.next(isLoggedIn);
    this.userRoleSubject.next(role || '');

    const userData = localStorage.getItem('user');
    if (this.userRoleSubject.value === 'user' && userData) {
      this.userService.setUser(JSON.parse(userData));
    } else if (this.userRoleSubject.value === 'driver' && userData) {
      this.driverService.setDriver(JSON.parse(userData));
    }
  }

  setRole(role: string) {
    this.userRoleSubject.next(role);
  }

  getRole(): Observable<string> {
    return this.userRoleSubject.asObservable();
  }

  setLoginPage(isLogin: boolean) {
    this.isLoginPageSubject.next(isLogin);
  }

  getIsLoginPage(): Observable<boolean> {
    return this.isLoginPageSubject.asObservable();
  }

  login(role: string) {
    this.getRole().subscribe((r) => {
      console.log('Setting role:', r);
    });

    this.isLoggedInSubject.next(true);
    this.userRoleSubject.next(role);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('role', role);
      localStorage.setItem('isLoggedIn', 'true');
    }
    setTimeout(() => {
      this.router.navigate([`/${role}`]);
    }, 2000);
  }

  logout() {
    this.isLoggedInSubject.next(false);
    this.userRoleSubject.next('');
    this.router.navigate(['/auth/login']);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('role');
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('user');
    }
  }

  authLogin(
    email: string,
    password: string,
    role: string
  ): Observable<ResponseStatus> {
    const defaultResponse: ResponseStatus = {
      status: 'error',
      message: 'Login failed: Invalid credentials.',
    };

    if (role === 'user') {
      return this.http.get<User[]>(this.userUrl).pipe(
        switchMap((users) => {
          const user = users.find(
            (u) => u.email === email && u.password === password
          );
          if (user) {
            this.userService.setUser(user);
            localStorage.setItem('user', JSON.stringify(user));
            this.login('user');
            return of({
              status: 'success',
              message: 'User logged in successfully.',
            });
          }
          return of(defaultResponse);
        }),
        catchError(() => of(defaultResponse))
      );
    } else if (role === 'driver') {
      return this.http.get<Driver[]>(this.driverUrl).pipe(
        switchMap((drivers) => {
          const driver = drivers.find(
            (d) => d.email === email && d.password === password
          );
          if (driver) {
            this.login('driver');
            localStorage.setItem('user', JSON.stringify(driver));
            this.driverService.setDriver(driver);
            return of({
              status: 'success',
              message: 'Driver logged in successfully.',
            });
          }
          return of(defaultResponse);
        }),
        catchError(() => of(defaultResponse))
      );
    }

    return of(defaultResponse);
  }
}
