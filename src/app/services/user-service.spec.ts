import { TestBed } from '@angular/core/testing';
import { UserService } from './user-service';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { User } from '../models/user';
import { ResponseStatus } from '../models/response-status';
import { of, throwError } from 'rxjs';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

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
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        UserService,
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should register a user successfully', (done) => {
    service.registerUser(mockUser).subscribe((response: ResponseStatus) => {
      expect(response.status).toBe('success');
      expect(response.message).toContain('User registered successfully');
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/auth/register-user'
    );
    expect(req.request.method).toBe('POST');
    req.flush({
      status: 'success',
      message: 'User registered successfully',
    });
  });

  it('should handle registration failure', (done) => {
    service.registerUser(mockUser).subscribe((response: ResponseStatus) => {
      expect(response.status).toBe('error');
      expect(response.message).toBe('Email already exists'); // Expect actual backend message
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/auth/register-user'
    );
    req.flush(
      { message: 'Email already exists' },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should fetch user by ID', (done) => {
    service.getUserById(mockUser.userId || '').subscribe((user) => {
      expect(user.email).toBe(mockUser.email);
      expect(user.fullName).toBe(mockUser.fullName);
      done();
    });

    const req = httpMock.expectOne(
      `http://localhost:8088/api/users/${mockUser.userId}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockUser);
  });

  it('should validate correct OTP code', (done) => {
    service
      .validateCode('1234', mockUser.userId || '')
      .subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Code verified successfully');
        done();
      });

    const req = httpMock.expectOne(
      `http://localhost:8088/api/users/verify-otp/${mockUser.userId}/1234`
    );
    expect(req.request.method).toBe('GET');
    req.flush({
      status: 'success',
      message: 'Code verified successfully',
    });
  });

  it('should return error for invalid OTP code', (done) => {
    service
      .validateCode('0000', mockUser.userId || '')
      .subscribe((response) => {
        expect(response.status).toBe('error');
        expect(response.message).toBe('Invalid OTP'); // Expect actual backend message
        done();
      });

    const req = httpMock.expectOne(
      `http://localhost:8088/api/users/verify-otp/${mockUser.userId}/0000`
    );
    req.flush(
      { message: 'Invalid OTP' },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should update user details successfully', (done) => {
    const updatedUser = { ...mockUser, fullName: 'Maneesh Updated' };

    // Mock getUserById to return Observable
    spyOn(service, 'getUserById').and.returnValue(of(mockUser));

    service
      .updateUserDetails(mockUser.userId || '', updatedUser)
      .subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('User details updated successfully');
        done();
      });

    const req = httpMock.expectOne(
      `http://localhost:8088/api/users/update/${mockUser.userId}`
    );
    expect(req.request.method).toBe('PUT');
    req.flush({
      status: 'success',
      message: 'User details updated successfully',
    });
  });

  it('should handle update user details failure when user not found', (done) => {
    // Mock getUserById to return user without userId
    spyOn(service, 'getUserById').and.returnValue(
      of({ ...mockUser, userId: undefined })
    );

    service.updateUserDetails('invalid-id', mockUser).subscribe((response) => {
      expect(response.status).toBe('error');
      expect(response.message).toBe('User not found.');
      done();
    });
  });

  it('should delete user successfully', (done) => {
    // Mock getUserById to return Observable
    spyOn(service, 'getUserById').and.returnValue(of(mockUser));

    service.deleteUser(mockUser.userId || '').subscribe((response) => {
      expect(response.status).toBe('success');
      expect(response.message).toContain('User deleted successfully');
      done();
    });

    const req = httpMock.expectOne(
      `http://localhost:8088/api/users/delete/${mockUser.email}`
    );
    expect(req.request.method).toBe('DELETE');
    req.flush({
      status: 'success',
      message: 'User deleted successfully',
    });
  });

  it('should handle delete user failure when user not found', (done) => {
    // Mock getUserById to return user without userId
    spyOn(service, 'getUserById').and.returnValue(
      of({ ...mockUser, userId: undefined })
    );

    service.deleteUser('invalid-id').subscribe((response) => {
      expect(response.status).toBe('error');
      expect(response.message).toBe('User not found.');
      done();
    });
  });

  it('should submit driver rating successfully', (done) => {
    service
      .rateDriver('user-1', 'driver-1', 'ride-1', 5, 'Excellent!')
      .subscribe((response) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Rating submitted successfully');
        done();
      });

    const req = httpMock.expectOne('http://localhost:8088/api/ratings');
    expect(req.request.method).toBe('POST');
    req.flush({
      status: 'success',
      message: 'Rating submitted successfully',
    });
  });

  it('should handle rating submission failure', (done) => {
    service
      .rateDriver('user-1', 'driver-1', 'ride-1', 5, 'Excellent!')
      .subscribe((response) => {
        expect(response.status).toBe('error');
        expect(response.message).toBe('Rating failed'); // Expect actual backend message
        done();
      });

    const req = httpMock.expectOne('http://localhost:8088/api/ratings');
    req.flush(
      { message: 'Rating failed' },
      { status: 500, statusText: 'Internal Server Error' }
    );
  });

  it('should handle update user details HTTP error', (done) => {
    spyOn(service, 'getUserById').and.returnValue(of(mockUser));

    service
      .updateUserDetails(mockUser.userId || '', mockUser)
      .subscribe((response) => {
        expect(response.status).toBe('error');
        expect(response.message).toBe('Update failed'); // Expect actual backend message
        done();
      });

    const req = httpMock.expectOne(
      `http://localhost:8088/api/users/update/${mockUser.userId}`
    );
    req.flush(
      { message: 'Update failed' },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should handle delete user HTTP error', (done) => {
    spyOn(service, 'getUserById').and.returnValue(of(mockUser));

    service.deleteUser(mockUser.userId || '').subscribe((response) => {
      expect(response.status).toBe('error');
      expect(response.message).toBe('Delete failed'); // Expect actual backend message
      done();
    });

    const req = httpMock.expectOne(
      `http://localhost:8088/api/users/delete/${mockUser.email}`
    );
    req.flush(
      { message: 'Delete failed' },
      { status: 500, statusText: 'Internal Server Error' }
    );
  });
});
