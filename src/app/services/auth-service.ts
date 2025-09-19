import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { BehaviorSubject, Observable, of, map } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';
import { filter, catchError, switchMap, tap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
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
      localStorage.removeItem('token');
    }
  }

  authLogin(email: string, password: string): Observable<ResponseStatus> {
    const defaultResponse: ResponseStatus = {
      status: 'error',
      message: 'Login failed: Invalid credentials.',
    };

    return this.http
      .post<any>('http://localhost:8082/api/auth/login', { email, password })
      .pipe(
        tap((res) => console.log('Login response:', res)),
        switchMap((res) => {
          if (res && res.accessToken && res.role) {
            if (isPlatformBrowser(this.platformId)) {
              localStorage.setItem('token', res.accessToken);
              localStorage.setItem('role', res.role);
              if (res.role === 'user') {
                this.userService.getUserById(res.id).subscribe((user) => {
                  console.log('Storing user data:', user);
                  this.userService.setUser(user);
                  localStorage.setItem('user', JSON.stringify(user));
                });
              } else {
                this.driverService.getDriverById(res.id).subscribe((driver) => {
                  console.log('Storing driver data:', driver);
                  this.driverService.setDriver(driver);
                  localStorage.setItem('user', JSON.stringify(driver));
                });
              }
              localStorage.setItem('isLoggedIn', 'true');
            }
            this.login(res.role);
            return of({
              status: 'success',
              message: res.message,
            });
          }
          return of(defaultResponse);
        }),
        catchError((error) => {
          console.error(error);
          return of({
            status: 'error',
            message: error.error?.message || 'Login failed: Server error.',
          });
        })
      );
  }

  resetPassword(
    formData: Partial<{
      email: string | null;
      newPassword: string | null;
      confirmPassword: string | null;
    }>
  ) {
    return this.http
      .put<{ status: string; message: string }>(
        'http://localhost:8082/api/auth/forgot-password',
        formData
      )
      .pipe(
        tap((res) => console.log('resetPassword response:', res)),
        map((res) => {
          if (res.status === 'success') {
            return res;
          } else {
            throw new Error(res.message);
          }
        }),
        catchError((error) => {
          console.error('Error in resetPassword:', error);
          throw error;
        })
      );
  }
}
