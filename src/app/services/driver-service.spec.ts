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
    email: 'sai@gamil.com',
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

    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('generateUniqueId', () => {
    it('should generate a unique driver ID', () => {
      const id1 = service.generateUniqueId();
      const id2 = service.generateUniqueId();

      expect(id1).toMatch(/^driver-[a-z0-9]{9}$/);
      expect(id2).toMatch(/^driver-[a-z0-9]{9}$/);
      expect(id1).not.toBe(id2);
    });
  });

  describe('registerDriver', () => {
    it('should register driver successfully', (done) => {
      const driverToRegister: Omit<Driver, 'id' | 'driverId'> = {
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
        rating: 4,
        role: 'driver',
      };

      service
        .registerDriver(driverToRegister as Driver)
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('success');
          expect(response.message).toBe('Driver registered successfully.');
          done();
        });

      const req = httpMock.expectOne('http://localhost:3000/drivers');
      expect(req.request.method).toBe('POST');
      expect(req.request.body.driverId).toMatch(/^driver-[a-z0-9]{9}$/);
      expect(req.request.body.fullName).toBe('sai raj');
      req.flush({ status: 'success' });
    });

    it('should handle registration error', (done) => {
      const driverToRegister: Omit<Driver, 'id' | 'driverId'> = {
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
        rating: 4,
        role: 'driver',
      };

      service
        .registerDriver(driverToRegister as Driver)
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('error');
          expect(response.message).toBe(
            'Something went wrong during registration.'
          );
          done();
        });

      const req = httpMock.expectOne('http://localhost:3000/drivers');
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('setDriver and getDriver', () => {
    it('should set driver in localStorage and BehaviorSubject', (done) => {
      service.setDriver(mockDriver);

      // Check localStorage
      const storedDriver = JSON.parse(localStorage.getItem('user') || '{}');
      expect(storedDriver).toEqual(mockDriver);

      // Check BehaviorSubject
      service.getDriver().subscribe((driver: Driver) => {
        expect(driver).toEqual(mockDriver);
        done();
      });
    });
  });

  describe('getDriverById', () => {
    it('should get driver by ID successfully', (done) => {
      service.getDriverById('driver-d02bvrndu').subscribe((driver: Driver) => {
        expect(driver).toEqual(mockDriver);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/drivers');
      expect(req.request.method).toBe('GET');
      req.flush([mockDriver]);
    });

    it('should handle driver not found', (done) => {
      service.getDriverById('nonexistent-driver').subscribe({
        next: () => fail('Should have thrown an error'),
        error: (error: any) => {
          expect(error.message).toBe('Driver not found');
          done();
        },
      });

      const req = httpMock.expectOne('http://localhost:3000/drivers');
      req.flush([]);
    });
  });

  describe('getAvailableDriverId', () => {
    it('should return available driver ID for car seater', (done) => {
      service
        .getAvailableDriverId('5')
        .subscribe((driverId: string | undefined) => {
          expect(driverId).toBe('driver-d02bvrndu');
          done();
        });

      const req = httpMock.expectOne('http://localhost:3000/drivers');
      req.flush([mockDriver]);
    });

    it('should return undefined when no available driver found for the specified car seater', (done) => {
      service
        .getAvailableDriverId('6')
        .subscribe((driverId: string | undefined) => {
          expect(driverId).toBeUndefined();
          done();
        });

      const req = httpMock.expectOne('http://localhost:3000/drivers');
      req.flush([mockDriver]);
    });

    it('should return undefined when no driver is available', (done) => {
      const unavailableDriver = { ...mockDriver, isAvailable: false };
      service
        .getAvailableDriverId('5')
        .subscribe((driverId: string | undefined) => {
          expect(driverId).toBeUndefined();
          done();
        });

      const req = httpMock.expectOne('http://localhost:3000/drivers');
      req.flush([unavailableDriver]);
    });

    it('should handle HTTP error and return undefined', (done) => {
      service
        .getAvailableDriverId('5')
        .subscribe((driverId: string | undefined) => {
          expect(driverId).toBeUndefined();
          done();
        });

      const req = httpMock.expectOne('http://localhost:3000/drivers');
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('getDriverId', () => {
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

  describe('setAvailability', () => {
    it('should update driver availability successfully', (done) => {
      service
        .setAvailability(false, 'driver-d02bvrndu')
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('success');
          expect(response.message).toBe('Availability updated successfully.');
          done();
        });

      const getReq = httpMock.expectOne('http://localhost:3000/drivers');
      getReq.flush([mockDriver]);

      const patchReq = httpMock.expectOne(
        `http://localhost:3000/drivers/${mockDriver.id}`
      );
      expect(patchReq.request.method).toBe('PATCH');
      expect(patchReq.request.body).toEqual({ isAvailable: false });
      patchReq.flush({ status: 'success' });
    });

    it('should handle driver not found', (done) => {
      service
        .setAvailability(false, 'nonexistent-driver')
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('error');
          expect(response.message).toBe('Driver not found.');
          done();
        });

      const req = httpMock.expectOne('http://localhost:3000/drivers');
      req.flush([]);
    });

    it('should handle update availability error', (done) => {
      service
        .setAvailability(false, 'driver-d02bvrndu')
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('error');
          expect(response.message).toBe('Failed to update availability.');
          done();
        });

      const getReq = httpMock.expectOne('http://localhost:3000/drivers');
      getReq.flush([mockDriver]);

      const patchReq = httpMock.expectOne(
        `http://localhost:3000/drivers/${mockDriver.id}`
      );
      patchReq.error(new ErrorEvent('Network error'));
    });

    it('should handle fetch drivers error', (done) => {
      service
        .setAvailability(false, 'driver-d02bvrndu')
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('error');
          expect(response.message).toBe('Failed to fetch driver data.');
          done();
        });

      const req = httpMock.expectOne('http://localhost:3000/drivers');
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('getDriverByAppId', () => {
    it('should get driver by app ID successfully', (done) => {
      service
        .getDriverByAppId('driver-d02bvrndu')
        .subscribe((driver: Driver | undefined) => {
          expect(driver).toEqual(mockDriver);
          done();
        });

      const req = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=driver-d02bvrndu'
      );
      expect(req.request.method).toBe('GET');
      req.flush([mockDriver]);
    });

    it('should return undefined when driver not found by app ID', (done) => {
      service
        .getDriverByAppId('nonexistent-driver')
        .subscribe((driver: Driver | undefined) => {
          expect(driver).toBeUndefined();
          done();
        });

      const req = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=nonexistent-driver'
      );
      req.flush([]);
    });

    it('should handle HTTP error and propagate it', (done) => {
      service.getDriverByAppId('driver-d02bvrndu').subscribe({
        next: () => fail('should have failed with an error'),
        error: (error) => {
          expect(error).toBeDefined();
          done();
        },
      });

      const req = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=driver-d02bvrndu'
      );
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('updateDriverDetails', () => {
    it('should update driver details successfully', (done) => {
      const updatedDriver = { ...mockDriver, fullName: 'Jane Doe' };

      service
        .updateDriverDetails('driver-d02bvrndu', updatedDriver)
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('success');
          expect(response.message).toBe('Driver details updated successfully.');
          done();
        });

      const getReq = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=driver-d02bvrndu'
      );
      getReq.flush([mockDriver]);

      const patchReq = httpMock.expectOne(
        `http://localhost:3000/drivers/${mockDriver.id}`
      );
      expect(patchReq.request.method).toBe('PATCH');
      expect(patchReq.request.body).toEqual(updatedDriver);
      patchReq.flush({ status: 'success' });
    });

    it('should handle driver not found for update', (done) => {
      service
        .updateDriverDetails('nonexistent-driver', mockDriver)
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('error');
          expect(response.message).toBe('Driver not found.');
          done();
        });

      const req = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=nonexistent-driver'
      );
      req.flush([]);
    });

    it('should handle update error', (done) => {
      service
        .updateDriverDetails('driver-d02bvrndu', mockDriver)
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('error');
          expect(response.message).toBe('Failed to update driver details.');
          done();
        });

      const getReq = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=driver-d02bvrndu'
      );
      getReq.flush([mockDriver]);

      const patchReq = httpMock.expectOne(
        `http://localhost:3000/drivers/${mockDriver.id}`
      );
      patchReq.error(new ErrorEvent('Network error'));
    });

    it('should handle fetch driver error for update', (done) => {
      service
        .updateDriverDetails('driver-d02bvrndu', mockDriver)
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('error'); // This now correctly fails because getDriverByAppId returns undefined
          expect(response.message).toBe('Failed to fetch driver for update.');
          done();
        });

      const req = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=driver-d02bvrndu'
      );
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('deleteDriver', () => {
    it('should delete driver successfully', (done) => {
      service
        .deleteDriver('driver-d02bvrndu')
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('success');
          expect(response.message).toBe('Driver deleted successfully.');
          done();
        });

      const getReq = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=driver-d02bvrndu'
      );
      getReq.flush([mockDriver]);

      const deleteReq = httpMock.expectOne(
        `http://localhost:3000/drivers/${mockDriver.id}`
      );
      expect(deleteReq.request.method).toBe('DELETE');
      deleteReq.flush({ status: 'success' });
    });

    it('should handle driver not found for deletion', (done) => {
      service
        .deleteDriver('nonexistent-driver')
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('error');
          expect(response.message).toBe('Driver not found.');
          done();
        });

      const req = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=nonexistent-driver'
      );
      req.flush([]);
    });

    it('should handle delete error', (done) => {
      service
        .deleteDriver('driver-d02bvrndu')
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('error');
          expect(response.message).toBe('Failed to delete driver.');
          done();
        });

      const getReq = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=driver-d02bvrndu'
      );
      getReq.flush([mockDriver]);

      const deleteReq = httpMock.expectOne(
        `http://localhost:3000/drivers/${mockDriver.id}`
      );
      deleteReq.error(new ErrorEvent('Network error'));
    });

    it('should handle fetch driver error for deletion', (done) => {
      service
        .deleteDriver('driver-d02bvrndu')
        .subscribe((response: ResponseStatus) => {
          expect(response.status).toBe('error'); // This now correctly fails because getDriverByAppId returns undefined
          expect(response.message).toBe('Failed to fetch driver for deletion.');
          done();
        });

      const req = httpMock.expectOne(
        'http://localhost:3000/drivers?driverId=driver-d02bvrndu'
      );
      req.error(new ErrorEvent('Network error'));
    });
  });
});
