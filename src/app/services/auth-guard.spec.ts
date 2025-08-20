import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ActivatedRouteSnapshot } from '@angular/router';
import { AuthGuard } from './auth-guard';
import { AuthService } from './auth-service';
import { BehaviorSubject } from 'rxjs';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let isLoggedInSubject: BehaviorSubject<boolean>;
  let userRoleSubject: BehaviorSubject<string>;

  beforeEach(() => {
    isLoggedInSubject = new BehaviorSubject<boolean>(false);
    userRoleSubject = new BehaviorSubject<string>('');

    const authSpy = jasmine.createSpyObj('AuthService', [], {
      isLoggedIn$: isLoggedInSubject.asObservable(),
      userRole$: userRoleSubject.asObservable()
    });
    const routerSpyObj = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        AuthGuard,
        { provide: AuthService, useValue: authSpy },
        { provide: Router, useValue: routerSpyObj }
      ]
    });

    guard = TestBed.inject(AuthGuard);
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    let mockRoute: ActivatedRouteSnapshot;

    beforeEach(() => {
      mockRoute = new ActivatedRouteSnapshot();
    });

    it('should allow access when user is logged in with correct role', (done) => {
      mockRoute.data = { role: 'user' };
      isLoggedInSubject.next(true);
      userRoleSubject.next('user');

      guard.canActivate(mockRoute).subscribe(result => {
        expect(result).toBe(true);
        expect(routerSpy.navigate).not.toHaveBeenCalled();
        done();
      });
    });

    it('should deny access when user is not logged in', (done) => {
      mockRoute.data = { role: 'user' };
      isLoggedInSubject.next(false);
      userRoleSubject.next('user');

      guard.canActivate(mockRoute).subscribe(result => {
        expect(result).toBe(false);
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
        done();
      });
    });

    it('should deny access when user has wrong role', (done) => {
      mockRoute.data = { role: 'admin' };
      isLoggedInSubject.next(true);
      userRoleSubject.next('user');

      guard.canActivate(mockRoute).subscribe(result => {
        expect(result).toBe(false);
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
        done();
      });
    });

    it('should deny access when user is not logged in and has wrong role', (done) => {
      mockRoute.data = { role: 'admin' };
      isLoggedInSubject.next(false);
      userRoleSubject.next('user');

      guard.canActivate(mockRoute).subscribe(result => {
        expect(result).toBe(false);
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
        done();
      });
    });

    it('should allow access for driver role when user is logged in as driver', (done) => {
      mockRoute.data = { role: 'driver' };
      isLoggedInSubject.next(true);
      userRoleSubject.next('driver');

      guard.canActivate(mockRoute).subscribe(result => {
        expect(result).toBe(true);
        expect(routerSpy.navigate).not.toHaveBeenCalled();
        done();
      });
    });

    it('should handle empty role data', (done) => {
      mockRoute.data = {};
      isLoggedInSubject.next(true);
      userRoleSubject.next('user');

      guard.canActivate(mockRoute).subscribe(result => {
        expect(result).toBe(false);
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
        done();
      });
    });

    it('should handle undefined role in route data', (done) => {
      mockRoute.data = { role: undefined };
      isLoggedInSubject.next(true);
      userRoleSubject.next('user');

      guard.canActivate(mockRoute).subscribe(result => {
        expect(result).toBe(false);
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
        done();
      });
    });
  });
});
