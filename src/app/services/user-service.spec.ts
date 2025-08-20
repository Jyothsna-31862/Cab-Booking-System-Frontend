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

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  const mockUser: User = {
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

  it('should register a user', () => {
    service.registerUser(mockUser).subscribe((res: ResponseStatus) => {
      expect(res.status).toBe('success');
      expect(res.message).toBe('User registered successfully.');
    });

    const req = httpMock.expectOne('http://localhost:3000/users');
    expect(req.request.method).toBe('POST');
    req.flush({});
  });

  it('should fetch user by ID', () => {
    service.getUserById(mockUser.userId || '').subscribe((user) => {
      expect(user.email).toBe(mockUser.email);
      expect(user.fullName).toBe(mockUser.fullName);
    });

    const req = httpMock.expectOne('http://localhost:3000/users');
    req.flush([mockUser]);
  });

  it('should validate correct code', () => {
    service.validateCode('1234', mockUser.userId || '').subscribe((res) => {
      expect(res.status).toBe('success');
      expect(res.message).toBe('Code verified successfully.');
    });

    const req = httpMock.expectOne('http://localhost:3000/users');
    req.flush([mockUser]);
  });

  it('should return error for invalid code', () => {
    service.validateCode('0000', mockUser.userId || '').subscribe((res) => {
      expect(res.status).toBe('error');
      expect(res.message).toBe('Invalid Code.');
    });

    const req = httpMock.expectOne('http://localhost:3000/users');
    req.flush([mockUser]);
  });

  it('should submit driver rating', () => {
    service
      .rateDriver('driver-1', 'ride-1', 5, 'Excellent!')
      .subscribe((res) => {
        expect(res.status).toBe('success');
        expect(res.message).toBe('Rating submitted successfully.');
      });

    const req = httpMock.expectOne('http://localhost:3000/ratings');
    expect(req.request.method).toBe('POST');
    req.flush({});
  });

  it('should update user details', () => {
    const updatedUser = { ...mockUser, fullName: 'Maneesh Updated' };

    service
      .updateUserDetails(mockUser.userId || '', updatedUser)
      .subscribe((res) => {
        expect(res.status).toBe('success');
        expect(res.message).toBe('User details updated successfully.');
      });

    const getReq = httpMock.expectOne(
      `http://localhost:3000/users?userId=${mockUser.userId}`
    );
    getReq.flush([mockUser]);

    const patchReq = httpMock.expectOne(
      `http://localhost:3000/users/${mockUser.id}`
    );
    expect(patchReq.request.method).toBe('PATCH');
    patchReq.flush({});
  });

  it('should delete user', () => {
    service.deleteUser(mockUser.userId || '').subscribe((res) => {
      expect(res.status).toBe('success');
      expect(res.message).toBe('User deleted successfully.');
    });

    const getReq = httpMock.expectOne(
      `http://localhost:3000/users?userId=${mockUser.userId}`
    );
    getReq.flush([mockUser]);

    const deleteReq = httpMock.expectOne(
      `http://localhost:3000/users/${mockUser.id}`
    );
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush({});
  });
});
