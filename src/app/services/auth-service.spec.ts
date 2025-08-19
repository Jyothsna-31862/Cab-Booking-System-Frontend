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
import { BehaviorSubject } from 'rxjs';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let routerSpy: jasmine.SpyObj<Router>;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let driverServiceSpy: jasmine.SpyObj<DriverService>;

  const mockDriver = {
    id: '94fd',
    fullName: 'sai raj',
    email: 'sai@gamil.com',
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

  const mockUser = {
    id: '7d21',
    fullName: 'Maneesh',
    email: 'qwe@gmail.com',
    phone: '1234567806',
    password: 'ASDqwe123@',
    gender: 'male',
    code: '1234',
    role: 'user',
    userId: 'user-eo7y4ivaz',
  };

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
      events: new BehaviorSubject(
        new NavigationEnd(0, '/auth/login', '/auth/login')
      ),
    });

    userServiceSpy = jasmine.createSpyObj('UserService', ['setUser']);
    driverServiceSpy = jasmine.createSpyObj('DriverService', ['setDriver']);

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

  it('should detect login page from router events', (done) => {
    service.isLoginPage$.subscribe((isLogin) => {
      expect(isLogin).toBeTrue();
      done();
    });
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

  it('should login user and navigate', () => {
    spyOn(localStorage, 'setItem');
    service.login('user');

    service.isLoggedIn$.subscribe((loggedIn) => {
      expect(loggedIn).toBeTrue();
    });

    service.userRole$.subscribe((role) => {
      expect(role).toBe('user');
    });

    expect(localStorage.setItem).toHaveBeenCalledWith('role', 'user');
    // uncomment when route paths are confirmed
    // expect(routerSpy.navigate).toHaveBeenCalledWith(['/user']);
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

    expect(localStorage.removeItem).toHaveBeenCalledWith('role');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
  });

  it('should authenticate user successfully', (done) => {
    service
      .authLogin(mockUser.email, mockUser.password, 'user')
      .subscribe((res) => {
        expect(res.status).toBe('success');
        expect(userServiceSpy.setUser).toHaveBeenCalledWith(mockUser);
        done();
      });

    const req = httpMock.expectOne('http://localhost:3000/users');
    expect(req.request.method).toBe('GET');
    req.flush([mockUser]);
  });

  it('should fail authentication with wrong credentials', (done) => {
    service.authLogin('wrong@test.com', 'wrong', 'user').subscribe((res) => {
      expect(res.status).toBe('error');
      done();
    });

    const req = httpMock.expectOne('http://localhost:3000/users');
    req.flush([mockUser]);
  });

  it('should authenticate driver successfully', (done) => {
    service
      .authLogin(mockDriver.email, mockDriver.password, 'driver')
      .subscribe((res) => {
        expect(res.status).toBe('success');
        expect(driverServiceSpy.setDriver).toHaveBeenCalledWith(mockDriver);
        done();
      });

    const req = httpMock.expectOne('http://localhost:3000/drivers');
    expect(req.request.method).toBe('GET');
    req.flush([mockDriver]);
  });
});
