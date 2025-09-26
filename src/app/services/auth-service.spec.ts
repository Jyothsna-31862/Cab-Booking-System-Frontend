import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth-service';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { Router, NavigationEnd } from '@angular/router';
import { UserService } from './user-service';
import { DriverService } from './driver-service';
import { PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, of } from 'rxjs';
import { User } from '../models/user';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let routerSpy: jasmine.SpyObj<Router>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let driverServiceSpy: jasmine.SpyObj<DriverService>;

  const mockDriver = {
    id: '94fd',
    fullName: 'sai raj',
    email: 'sai@gmail.com',
    phone: '0987654321',
    vehicleName: 'Maruti Suzuki',
    vehicleNumber: 'AP35TS2341',
    carSeater: '5',
    licenceNumber: 'AP0420150012345',
    password: 'qweASD@123',
    isAvailable: false,
    gender: 'male',
    role: 'driver',
    driverId: 'driver-d02bvrndu',
    rating: 4,
  };

  const mockUser: User = {
    fullName: 'Maneesh',
    email: 'qwe@gmail.com',
    phone: '1234567806',
    password: 'ASDqwe123@',
    gender: 'male',
    code: 1234,
    role: 'user',
    userId: 'user-eo7y4ivaz',
  };

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
      events: new BehaviorSubject(
        new NavigationEnd(0, '/auth/login', '/auth/login')
      ),
    });

    userServiceSpy = jasmine.createSpyObj('UserService', [
      'setUser',
      'getUserById',
    ]);
    driverServiceSpy = jasmine.createSpyObj('DriverService', [
      'setDriver',
      'getDriverById',
    ]);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService,
        { provide: Router, useValue: routerSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: DriverService, useValue: driverServiceSpy },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should restore session from localStorage', () => {
    localStorage.setItem('role', 'user');
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('user', JSON.stringify(mockUser));

    service.restoreSession();

    service.isLoggedIn$.subscribe((loggedIn) => {
      expect(loggedIn).toBeTrue();
    });

    service.userRole$.subscribe((role) => {
      expect(role).toBe('user');
    });

    expect(userServiceSpy.setUser).toHaveBeenCalledWith(mockUser);
  });

  it('should login successfully with valid credentials', (done) => {
    userServiceSpy.getUserById.and.returnValue(of(mockUser));

    service
      .authLogin(mockUser.email, mockUser.password || '')
      .subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Login successful');
        done();
      });

    const req = httpMock.expectOne('http://localhost:8088/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush({
      status: 'success',
      message: 'Login successful',
      accessToken: 'mock-token',
      role: 'user',
      id: mockUser.userId,
    });
  });

  it('should handle login failure', (done) => {
    service
      .authLogin('wrong@email.com', 'wrongpassword')
      .subscribe((response) => {
        expect(response.status).toBe('error');
        expect(response.message).toContain('Invalid credentials');
        done();
      });

    const req = httpMock.expectOne('http://localhost:8088/api/auth/login');
    req.flush(
      { message: 'Invalid credentials' },
      { status: 401, statusText: 'Unauthorized' }
    );
  });

  it('should reset password successfully', (done) => {
    service
      .resetPassword('test@email.com', 'newpassword')
      .subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Password reset successfully');
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/auth/forgot-password'
    );
    expect(req.request.method).toBe('PUT');
    req.flush({
      status: 'success',
      message: 'Password reset successfully',
    });
  });

  it('should logout and clear localStorage', () => {
    spyOn(localStorage, 'removeItem');
    service.logout();

    service.isLoggedIn$.subscribe((loggedIn) => {
      expect(loggedIn).toBeFalse();
    });

    service.userRole$.subscribe((role) => {
      expect(role).toBe('');
    });

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
  });

  it('should authenticate driver successfully', (done) => {
    driverServiceSpy.getDriverById.and.returnValue(of(mockDriver));

    service
      .authLogin(mockDriver.email, mockDriver.password)
      .subscribe((response) => {
        expect(response.status).toBe('success');
        expect(driverServiceSpy.setDriver).toHaveBeenCalled();
        done();
      });

    const req = httpMock.expectOne('http://localhost:8088/api/auth/login');
    req.flush({
      status: 'success',
      message: 'Login successful',
      accessToken: 'mock-token',
      role: 'driver',
      id: mockDriver.driverId,
    });
  });
});
