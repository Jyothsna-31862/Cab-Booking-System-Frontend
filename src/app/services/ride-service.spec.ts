import { TestBed } from '@angular/core/testing';
import { RideService } from './ride-service';
import { UserService } from './user-service';
import { DriverService } from './driver-service';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { Ride } from '../models/ride';
import { of } from 'rxjs';

describe('RideService', () => {
  let service: RideService;
  let httpMock: HttpTestingController;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let driverServiceSpy: jasmine.SpyObj<DriverService>;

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
    status: 'pending',
    fare: 250,
    distance: 30,
    id: 'ride-db001',
  };

  beforeEach(() => {
    userServiceSpy = jasmine.createSpyObj('UserService', ['getUserId']);
    driverServiceSpy = jasmine.createSpyObj('DriverService', [
      'getAvailableDriverId',
      'getDriverId',
    ]);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        RideService,
        { provide: UserService, useValue: userServiceSpy },
        { provide: DriverService, useValue: driverServiceSpy },
      ],
    });

    service = TestBed.inject(RideService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should book a ride successfully', (done) => {
    userServiceSpy.getUserId.and.returnValue(mockRide.userId);
    driverServiceSpy.getAvailableDriverId.and.returnValue(
      of(mockRide.driverId)
    );

    service.bookRide(mockRide).subscribe((res) => {
      expect(res.status).toBe('success');
      expect(res.message).toBe('Ride booked successfully.');
      done();
    });

    const req = httpMock.expectOne('http://localhost:3000/rides');
    expect(req.request.method).toBe('POST');
    req.flush(mockRide);
  });

  it('should return error if no driver is available', (done) => {
    driverServiceSpy.getAvailableDriverId.and.returnValue(of(undefined));

    service.bookRide(mockRide).subscribe((res) => {
      expect(res.status).toBe('error');
      expect(res.message).toBe('No available driver found');
      done();
    });

    // No POST request expected since driver is null
  });

  it('should fetch ride by rideId', (done) => {
    service.getRideByRideId(mockRide.rideId || '').subscribe((ride) => {
      expect(ride).toEqual(mockRide);
      done();
    });

    const req = httpMock.expectOne('http://localhost:3000/rides');
    expect(req.request.method).toBe('GET');
    req.flush([mockRide]);
  });

  it('should cancel ride by ID', (done) => {
    spyOn(service, 'getRideByRideId').and.returnValue(of(mockRide));

    service.cancelRideById(mockRide.rideId || '').subscribe((res) => {
      expect(res.status).toBe('success');
      expect(res.message).toBe('Ride cancelled successfully.');
      done();
    });

    const req = httpMock.expectOne(
      `http://localhost:3000/rides/${mockRide.id}`
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'cancelled' });
    req.flush({});
  });

  it('should start ride by ID', (done) => {
    spyOn(service, 'getRideByRideId').and.returnValue(of(mockRide));

    service.startRide(mockRide.rideId || '').subscribe((res) => {
      expect(res.status).toBe('success');
      expect(res.message).toBe('Ride started successfully.');
      done();
    });

    const req = httpMock.expectOne(
      `http://localhost:3000/rides/${mockRide.id}`
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'ongoing' });
    req.flush({});
  });

  it('should end ride by ID', (done) => {
    spyOn(service, 'getRideByRideId').and.returnValue(of(mockRide));

    service.endRide(mockRide.rideId || '').subscribe((res) => {
      expect(res.status).toBe('success');
      expect(res.message).toBe('Ride ended successfully.');
      done();
    });

    const req = httpMock.expectOne(
      `http://localhost:3000/rides/${mockRide.id}`
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'completed' });
    req.flush({});
  });

  it('should get rides for user', (done) => {
    userServiceSpy.getUserId.and.returnValue(mockRide.userId);

    service.getRides().subscribe((rides) => {
      expect(rides.length).toBe(1);
      expect(rides[0].userId).toBe(mockRide.userId);
      done();
    });

    const req = httpMock.expectOne('http://localhost:3000/rides');
    expect(req.request.method).toBe('GET');
    req.flush([mockRide]);
  });

  it('should get rides for driver', (done) => {
    driverServiceSpy.getDriverId.and.returnValue(mockRide.driverId || '');

    service.getRidesForDriver().subscribe((rides) => {
      expect(rides.length).toBe(1);
      expect(rides[0].driverId).toBe(mockRide.driverId);
      done();
    });

    const req = httpMock.expectOne('http://localhost:3000/rides');
    expect(req.request.method).toBe('GET');
    req.flush([mockRide]);
  });
});
