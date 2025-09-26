import { TestBed } from '@angular/core/testing';
import { DriverService } from './driver-service';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { Driver } from '../models/driver';
import { ResponseStatus } from '../models/response-status';

describe('DriverService', () => {
  let service: DriverService;
  let httpMock: HttpTestingController;

  const mockDriver: Driver = {
    driverId: 'driver-d02bvrndu',
    fullName: 'sai raj',
    email: 'sai@gmail.com',
    phone: '0987654321',
    vehicleName: 'Maruti Suzuki',
    vehicleNumber: 'AP35TS2341',
    carSeater: '5',
    licenceNumber: 'AP0420150012345',
    password: 'qweASD@123',
    isAvailable: true,
    gender: 'male',
    rating: 4,
    role: 'driver',
    id: '94fd',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        DriverService,
      ],
    });

    service = TestBed.inject(DriverService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should register driver successfully', (done) => {
    const driverToRegister = { ...mockDriver };
    delete driverToRegister.id;

    service
      .registerDriver(driverToRegister)
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Driver registered successfully');
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/auth/register-driver'
    );
    expect(req.request.method).toBe('POST');
    req.flush({
      status: 'success',
      message: 'Driver registered successfully',
    });
  });

  it('should handle registration error', (done) => {
    service.registerDriver(mockDriver).subscribe((response: ResponseStatus) => {
      expect(response.status).toBe('error');
      expect(response.message).toContain('Driver registration failed');
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/auth/register-driver'
    );
    req.flush(
      { message: 'Email already exists' },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should set and get driver', (done) => {
    service.setDriver(mockDriver);

    const storedDriver = JSON.parse(localStorage.getItem('user') || '{}');
    expect(storedDriver).toEqual(mockDriver);

    service.getDriver().subscribe((driver: Driver) => {
      expect(driver).toEqual(mockDriver);
      done();
    });
  });

  it('should get driver by ID successfully', (done) => {
    service.getDriverById('driver-d02bvrndu').subscribe((driver: Driver) => {
      expect(driver).toEqual(mockDriver);
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/drivers/driver-d02bvrndu'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockDriver);
  });

  it('should handle driver not found error', (done) => {
    service.getDriverById('nonexistent-driver').subscribe({
      next: () => fail('Should have thrown an error'),
      error: (error: any) => {
        expect(error).toBeDefined();
        done();
      },
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/drivers/nonexistent-driver'
    );
    req.flush(
      { message: 'Driver not found' },
      { status: 404, statusText: 'Not Found' }
    );
  });

  it('should return available driver ID', (done) => {
    service.getAvailableDriverId('5').subscribe((driverId: string) => {
      expect(driverId).toBe('driver-d02bvrndu');
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/drivers/available?carSeater=5'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockDriver);
  });

  it('should return empty string when no driver available', (done) => {
    service.getAvailableDriverId('5').subscribe((driverId: string) => {
      expect(driverId).toBe('');
      done();
    });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/drivers/available?carSeater=5'
    );
    req.flush(null);
  });

  it('should update driver availability successfully', (done) => {
    service
      .setAvailability('driver-d02bvrndu')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Availability updated');
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/drivers/status/driver-d02bvrndu'
    );
    expect(req.request.method).toBe('PATCH');
    req.flush({
      status: 'success',
      message: 'Availability updated',
      data: mockDriver,
    });
  });

  it('should update driver details successfully', (done) => {
    const updatedDriver = { ...mockDriver, fullName: 'Jane Doe' };

    service
      .updateDriverDetails('driver-d02bvrndu', updatedDriver)
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain(
          'Driver details updated successfully'
        );
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/drivers/driver-d02bvrndu'
    );
    expect(req.request.method).toBe('PUT');
    req.flush({
      status: 'success',
      message: 'Driver details updated successfully',
      data: updatedDriver,
    });
  });

  it('should delete driver successfully', (done) => {
    service
      .deleteDriver('sai@gmail.com')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Driver deleted successfully');
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/auth/delete/sai@gmail.com'
    );
    expect(req.request.method).toBe('DELETE');
    req.flush({
      status: 'success',
      message: 'Driver deleted successfully',
    });
  });

  it('should handle delete error', (done) => {
    service
      .deleteDriver('sai@gmail.com')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('error');
        expect(response.message).toContain('Failed to delete driver');
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/auth/delete/sai@gmail.com'
    );
    req.flush(
      { message: 'Delete failed' },
      { status: 500, statusText: 'Internal Server Error' }
    );
  });

  it('should return current driver ID', () => {
    service.setDriver(mockDriver);
    const driverId = service.getDriverId();
    expect(driverId).toBe('driver-d02bvrndu');
  });

  it('should return empty string when no driver set', () => {
    const driverId = service.getDriverId();
    expect(driverId).toBe('');
  });
});
