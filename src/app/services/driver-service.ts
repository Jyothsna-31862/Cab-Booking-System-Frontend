import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, BehaviorSubject } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { Driver } from '../models/driver';
import { ResponseStatus } from '../models/response-status';

@Injectable({
  providedIn: 'root',
})
export class DriverService {
  private driverUrl = 'http://localhost:3000/drivers';

  private drive = new BehaviorSubject<Driver>({
    driverId: '',
    fullName: '',
    email: '',
    phone: '',
    carSeater: '',
    isAvailable: true,
    vehicleNumber: '',
    vehicleName: '',
    licenceNumber: '',
    gender: '',
    rating: 0,
    role: 'driver',
  });

  constructor(private http: HttpClient) {}

  registerDriver(driver: Driver): Observable<ResponseStatus> {
    const driverWithId = {
      ...driver,
      driverId: this.generateUniqueId(),
    };

    return this.http.post<ResponseStatus>(this.driverUrl, driverWithId).pipe(
      map((response) => ({
        status: 'success',
        message: 'Driver registered successfully.',
      })),
      catchError(() =>
        of({
          status: 'error',
          message: 'Something went wrong during registration.',
        })
      )
    );
  }

  generateUniqueId(): string {
    return 'driver-' + Math.random().toString(36).substr(2, 9);
  }

  setDriver(driver: Driver) {
    this.drive.next(driver);
  }

  getDriver(): Observable<Driver> {
    return this.drive.asObservable();
  }

  getDriverById(driverId: string): Observable<Driver> {
    return this.http.get<Driver[]>(this.driverUrl).pipe(
      map((drivers) => {
        const driver = drivers.find((d) => d.driverId === driverId);
        if (driver) {
          console.log('Driver found:', driver);
          return driver;
        } else {
          console.error('Driver not found with ID:', driverId);
          throw new Error('Driver not found');
        }
      })
    );
  }

  getAvailableDriverId(carSeater: string): Observable<string | undefined> {
    return this.http.get<Driver[]>(this.driverUrl).pipe(
      map((drivers) => {
        const availableDrivers = drivers.filter(
          (driver) => driver.isAvailable && driver.carSeater === carSeater
        );
        const driverId =
          availableDrivers.length > 0
            ? availableDrivers[0].driverId
            : undefined;
        return driverId;
      }),
      catchError((error) => {
        console.error('Error fetching drivers:', error);
        return of(undefined);
      })
    );
  }

  getDriverId(): string {
    return this.drive.value.driverId || '';
  }

  setAvailability(
    available: boolean,
    driverId: string
  ): Observable<ResponseStatus> {
    console.log(available, 'gdugds');
    return this.http.get<Driver[]>(this.driverUrl).pipe(
      switchMap((drivers: Driver[]) => {
        console;
        const driver = drivers.find((d) => d.driverId === driverId);
        if (!driver) {
          return of({
            status: 'error',
            message: 'Driver not found.',
          });
        }
        return this.http
          .patch(`${this.driverUrl}/${driver.id}`, {
            isAvailable: available,
          })
          .pipe(
            map(() => ({
              status: 'success',
              message: 'Availability updated successfully.',
            })),
            catchError((error) => {
              console.error('Error updating availability:', error);
              return of({
                status: 'error',
                message: 'Failed to update availability.',
              });
            })
          );
      }),
      catchError((error) => {
        console.error('Error fetching drivers:', error);
        return of({
          status: 'error',
          message: 'Failed to fetch driver data.',
        });
      })
    );
  }
}
