import { TestBed } from '@angular/core/testing';
import { RideService } from './ride-service';
import { UserService } from './user-service';
import { DriverService } from './driver-service';
import { AuthService } from './auth-service';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { Ride } from '../models/ride';
import { ResponseStatus } from '../models/response-status';
import { of } from 'rxjs';

describe('RideService', () => {
  let service: RideService;
  let httpMock: HttpTestingController;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let driverServiceSpy: jasmine.SpyObj<DriverService>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  const mockRide: Ride = {
    rideId: 'ride-abc123',
    userId: 'user-xyz789',
    driverId: 'driver-123',
    pickupLocation: 'Chennai',
    dropLocation: 'Thiruporur',
    bookingDate: '2025-08-20',
    bookingTime: '13:00',
    immediateBooking: true,
    carSeater: '4',
    status: 'PENDING',
    fare: 250,
    distance: 30,
  };

  beforeEach(() => {
    userServiceSpy = jasmine.createSpyObj('UserService', ['getUserId']);
    driverServiceSpy = jasmine.createSpyObj('DriverService', [
      'getAvailableDriverId',
      'getDriverId',
    ]);
    authServiceSpy = jasmine.createSpyObj('AuthService', ['getRole']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        RideService,
        { provide: UserService, useValue: userServiceSpy },
        { provide: DriverService, useValue: driverServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
      ],
    });

    service = TestBed.inject(RideService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Verify and flush any remaining requests
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should book a ride successfully', (done) => {
    userServiceSpy.getUserId.and.returnValue(mockRide.userId || '');
    driverServiceSpy.getAvailableDriverId.and.returnValue(
      of(mockRide.driverId || '')
    );

    service.bookRide(mockRide).subscribe((response: ResponseStatus) => {
      expect(response.status).toBe('success');
      expect(response.message).toContain('Ride booked successfully');
      done();
    });

    const req = httpMock.expectOne('http://localhost:8088/api/rides/book');
    expect(req.request.method).toBe('POST');
    req.flush({
      status: 'success',
      message: 'Ride booked successfully',
      ...mockRide,
    });
  });

  it('should return error if no driver is available', (done) => {
    driverServiceSpy.getAvailableDriverId.and.returnValue(of(''));

    service.bookRide(mockRide).subscribe((response: ResponseStatus) => {
      expect(response.status).toBe('error');
      expect(response.message).toBe('No available driver found');
      done();
    });

    // No HTTP request should be made when no driver is available
  });

  it('should handle booking error', (done) => {
    userServiceSpy.getUserId.and.returnValue(mockRide.userId || '');
    driverServiceSpy.getAvailableDriverId.and.returnValue(
      of(mockRide.driverId || '')
    );

    service.bookRide(mockRide).subscribe((response: ResponseStatus) => {
      expect(response.status).toBe('error');
      expect(response.message).toBe('Failed to book ride.');
      done();
    });

    const req = httpMock.expectOne('http://localhost:8088/api/rides/book');
    expect(req.request.method).toBe('POST');
    req.flush(
      { message: 'Failed to book ride.' },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should fetch ride by ID', (done) => {
    service.getRideById('ride-abc123').subscribe((ride) => {
      expect(ride).toEqual(mockRide);
      done();
    });

    // Handle the main ride request
    const rideReq = httpMock.expectOne(
      'http://localhost:8088/api/rides/ride-abc123'
    );
    expect(rideReq.request.method).toBe('GET');
    rideReq.flush(mockRide);

    // Handle pickup location request (Chennai)
    setTimeout(() => {
      const pickupLocationReqs = httpMock.match(
        'http://localhost:8088/api/locations/chennai'
      );
      pickupLocationReqs.forEach((req) => {
        req.flush({ coordinates: [80.2707, 13.0827] });
      });

      // Handle drop location request (Thiruporur)
      const dropLocationReqs = httpMock.match(
        'http://localhost:8088/api/locations/thiruporur'
      );
      dropLocationReqs.forEach((req) => {
        req.flush({ coordinates: [80.1963, 12.7839] });
      });
    }, 0);
  });

  it('should accept ride request', (done) => {
    service
      .acceptRideRequest('ride-abc123')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Ride accepted successfully');
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/status/ride-abc123'
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'ONGOING' });
    req.flush({
      status: 'success',
      message: 'Ride accepted successfully',
    });
  });

  it('should start ride', (done) => {
    service.startRide('ride-abc123').subscribe((response: ResponseStatus) => {
      expect(response.status).toBe('success');
      expect(response.message).toContain('Ride started successfully');
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/status/ride-abc123'
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'ONGOING' });
    req.flush({
      status: 'success',
      message: 'Ride started successfully',
    });
  });

  it('should end ride', (done) => {
    service.endRide('ride-abc123').subscribe((response: ResponseStatus) => {
      expect(response.status).toBe('success');
      expect(response.message).toContain('Ride ended successfully');
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/status/ride-abc123'
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'COMPLETED' });
    req.flush({
      status: 'success',
      message: 'Ride ended successfully',
    });
  });

  it('should decline ride request', (done) => {
    service
      .declineRideRequest('ride-abc123')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Ride declined successfully');
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/status/ride-abc123'
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'DECLINED' });
    req.flush({
      status: 'success',
      message: 'Ride declined successfully',
    });
  });

  it('should cancel ride by ID', (done) => {
    authServiceSpy.getRole.and.returnValue(of('user'));

    service
      .cancelRideById('ride-abc123', 'Changed plans')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Ride cancelled successfully');
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/cancel/ride-abc123'
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({
      status: 'CANCELLED',
      reason: 'Changed plans',
      cancelledBy: 'user',
    });
    req.flush({
      status: 'success',
      message: 'Ride cancelled successfully',
    });
  });

  it('should get rides for user', (done) => {
    userServiceSpy.getUserId.and.returnValue('user-xyz789');

    service.getRides().subscribe((rides) => {
      expect(rides.length).toBe(1);
      expect(rides[0].userId).toBe('user-xyz789');
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/user/user-xyz789'
    );
    expect(req.request.method).toBe('GET');
    req.flush([mockRide]);
  });

  it('should get rides for driver', (done) => {
    driverServiceSpy.getDriverId.and.returnValue('driver-123');

    service.getRidesForDriver().subscribe((rides) => {
      expect(rides.length).toBe(1);
      expect(rides[0].driverId).toBe('driver-123');
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/driver/driver-123'
    );
    expect(req.request.method).toBe('GET');
    req.flush([mockRide]);
  });

  it('should return empty array when getting rides for user fails', (done) => {
    userServiceSpy.getUserId.and.returnValue('user-xyz789');

    service.getRides().subscribe((rides) => {
      // Service catches errors and returns empty array
      expect(Array.isArray(rides)).toBe(true);
      expect(rides.length).toBe(0);
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/user/user-xyz789'
    );
    req.flush(
      { message: 'User not found' },
      { status: 404, statusText: 'Not Found' }
    );
  });

  it('should return empty array when getting rides for driver fails', (done) => {
    driverServiceSpy.getDriverId.and.returnValue('driver-123');

    service.getRidesForDriver().subscribe((rides) => {
      // Service catches errors and returns empty array
      expect(Array.isArray(rides)).toBe(true);
      expect(rides.length).toBe(0);
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/driver/driver-123'
    );
    req.flush(
      { message: 'Driver not found' },
      { status: 404, statusText: 'Not Found' }
    );
  });

  it('should handle error when accepting ride', (done) => {
    service
      .acceptRideRequest('ride-abc123')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('error');
        expect(response.message).toBe('Accept failed'); // Expect actual backend message
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/status/ride-abc123'
    );
    req.flush(
      { message: 'Accept failed' },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should handle error when cancelling ride', (done) => {
    authServiceSpy.getRole.and.returnValue(of('user'));

    service
      .cancelRideById('ride-abc123', 'Changed plans')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('error');
        expect(response.message).toBe('Cancel failed'); // Expect actual backend message
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/cancel/ride-abc123'
    );
    req.flush(
      { message: 'Cancel failed' },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should handle error when starting ride', (done) => {
    service.startRide('ride-abc123').subscribe((response: ResponseStatus) => {
      expect(response.status).toBe('error');
      expect(response.message).toBe('Start failed'); // Expect actual backend message
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/status/ride-abc123'
    );
    req.flush(
      { message: 'Start failed' },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should handle error when ending ride', (done) => {
    service.endRide('ride-abc123').subscribe((response: ResponseStatus) => {
      expect(response.status).toBe('error');
      expect(response.message).toBe('End failed'); // Expect actual backend message
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/status/ride-abc123'
    );
    req.flush(
      { message: 'End failed' },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should handle error when declining ride', (done) => {
    service
      .declineRideRequest('ride-abc123')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('error');
        expect(response.message).toBe('Decline failed'); // Expect actual backend message
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/rides/status/ride-abc123'
    );
    req.flush(
      { message: 'Decline failed' },
      { status: 400, statusText: 'Bad Request' }
    );
  });
});
