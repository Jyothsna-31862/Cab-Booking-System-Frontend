import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { of, BehaviorSubject } from 'rxjs';
import { LoggedInGuard } from './logged-in-guard';
import { AuthService } from './auth-service';

describe('LoggedInGuard', () => {
  let guard: LoggedInGuard;
  let mockAuthService: jasmine.SpyObj<AuthService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let isLoggedInSubject: BehaviorSubject<boolean>;
  let userRoleSubject: BehaviorSubject<string>;

  beforeEach(() => {
    isLoggedInSubject = new BehaviorSubject<boolean>(false);
    userRoleSubject = new BehaviorSubject<string>('');

    const authServiceSpy = jasmine.createSpyObj('AuthService', [], {
      isLoggedIn$: isLoggedInSubject.asObservable(),
      userRole$: userRoleSubject.asObservable()
    });

    const routerSpy = jasmine.createSpyObj('Router', ['parseUrl']);

    TestBed.configureTestingModule({
      providers: [
        LoggedInGuard,
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });

    guard = TestBed.inject(LoggedInGuard);
    mockAuthService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should allow access when user is not logged in', (done) => {
    isLoggedInSubject.next(false);
    userRoleSubject.next('');

    guard.canActivate().subscribe(result => {
      expect(result).toBe(true);
      done();
    });
  });

  it('should redirect to /user when user is logged in as user', (done) => {
    const mockUrlTree = {} as UrlTree;
    mockRouter.parseUrl.and.returnValue(mockUrlTree);
    spyOn(console, 'log');

    isLoggedInSubject.next(true);
    userRoleSubject.next('user');

    guard.canActivate().subscribe(result => {
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/user');
      expect(result).toBe(mockUrlTree);
      expect(console.log).toHaveBeenCalledWith(
        'User is already logged in, redirecting based on role',
        'user'
      );
      done();
    });
  });

  it('should redirect to /driver when user is logged in as driver', (done) => {
    const mockUrlTree = {} as UrlTree;
    mockRouter.parseUrl.and.returnValue(mockUrlTree);
    spyOn(console, 'log');

    isLoggedInSubject.next(true);
    userRoleSubject.next('driver');

    guard.canActivate().subscribe(result => {
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/driver');
      expect(result).toBe(mockUrlTree);
      expect(console.log).toHaveBeenCalledWith(
        'User is already logged in, redirecting based on role',
        'driver'
      );
      done();
    });
  });

  it('should redirect to /auth/login when user is logged in with unknown role', (done) => {
    const mockUrlTree = {} as UrlTree;
    mockRouter.parseUrl.and.returnValue(mockUrlTree);
    spyOn(console, 'log');

    isLoggedInSubject.next(true);
    userRoleSubject.next('admin');

    guard.canActivate().subscribe(result => {
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/auth/login');
      expect(result).toBe(mockUrlTree);
      expect(console.log).toHaveBeenCalledWith(
        'User is already logged in, redirecting based on role',
        'admin'
      );
      done();
    });
  });

  it('should redirect to /auth/login when user is logged in with empty role', (done) => {
    const mockUrlTree = {} as UrlTree;
    mockRouter.parseUrl.and.returnValue(mockUrlTree);
    spyOn(console, 'log');

    isLoggedInSubject.next(true);
    userRoleSubject.next('');

    guard.canActivate().subscribe(result => {
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/auth/login');
      expect(result).toBe(mockUrlTree);
      expect(console.log).toHaveBeenCalledWith(
        'User is already logged in, redirecting based on role',
        ''
      );
      done();
    });
  });

  it('should take only one emission from observables', (done) => {
    const mockUrlTree = {} as UrlTree;
    mockRouter.parseUrl.and.returnValue(mockUrlTree);

    isLoggedInSubject.next(true);
    userRoleSubject.next('user');

    let emissionCount = 0;
    guard.canActivate().subscribe(() => {
      emissionCount++;
      expect(emissionCount).toBe(1);
      
      // Emit again to test that take(1) works
      isLoggedInSubject.next(false);
      userRoleSubject.next('');
      
      setTimeout(() => {
        expect(emissionCount).toBe(1);
        done();
      }, 100);
    });
  });

  it('should handle role changes correctly', (done) => {
    const mockUrlTree = {} as UrlTree;
    mockRouter.parseUrl.and.returnValue(mockUrlTree);

    // First emission - user role
    isLoggedInSubject.next(true);
    userRoleSubject.next('user');

    guard.canActivate().subscribe(result => {
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/user');
      expect(result).toBe(mockUrlTree);
      done();
    });
  });

  it('should handle simultaneous login state and role changes', (done) => {
    isLoggedInSubject.next(false);
    userRoleSubject.next('user');

    guard.canActivate().subscribe(result => {
      expect(result).toBe(true);
      expect(mockRouter.parseUrl).not.toHaveBeenCalled();
      done();
    });
  });

  it('should work with different role case variations', (done) => {
    const mockUrlTree = {} as UrlTree;
    mockRouter.parseUrl.and.returnValue(mockUrlTree);

    isLoggedInSubject.next(true);
    userRoleSubject.next('USER');

    guard.canActivate().subscribe(result => {
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/auth/login');
      expect(result).toBe(mockUrlTree);
      done();
    });
  });

  it('should handle null or undefined role', (done) => {
    const mockUrlTree = {} as UrlTree;
    mockRouter.parseUrl.and.returnValue(mockUrlTree);
    spyOn(console, 'log');

    isLoggedInSubject.next(true);
    userRoleSubject.next(null as any);

    guard.canActivate().subscribe(result => {
      expect(mockRouter.parseUrl).toHaveBeenCalledWith('/auth/login');
      expect(result).toBe(mockUrlTree);
      expect(console.log).toHaveBeenCalledWith(
        'User is already logged in, redirecting based on role',
        null
      );
      done();
    });
  });
});
