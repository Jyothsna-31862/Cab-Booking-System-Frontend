import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, BehaviorSubject, tap } from 'rxjs';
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
    localStorage.setItem('user', JSON.stringify(driver));
    this.drive.next(driver);
  }

  getDriver(): Observable<Driver> {
    return this.drive.asObservable();
  }

  // Get fresh driver data from server (for refreshing after updates)
  getDriverFromServer(driverId: string): Observable<Driver> {
    return this.http.get<Driver[]>(this.driverUrl).pipe(
      map((drivers) => {
        const driver = drivers.find((d) => d.driverId === driverId);
        if (driver) {
          console.log('Fresh driver data from server:', driver);
          // Update local state with fresh data
          this.drive.next(driver);
          return driver;
        } else {
          console.error('Driver not found with ID:', driverId);
          throw new Error('Driver not found');
        }
      }),
      catchError((error) => {
        console.error('Error fetching driver from server:', error);
        throw error;
      })
    );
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
    console.log('Setting availability to:', available, 'for driver:', driverId);
    return this.http.get<Driver[]>(this.driverUrl).pipe(
      switchMap((drivers: Driver[]) => {
        console.log('Found drivers:', drivers.length);
        const driver = drivers.find((d) => d.driverId === driverId);
        
        if (!driver) {
          console.error('Driver not found with driverId:', driverId);
          return of({
            status: 'error',
            message: 'Driver not found.',
          });
        }
        
        console.log('Found driver:', driver.fullName, 'with database ID:', driver.id);
        console.log('Current availability:', driver.isAvailable, '→ New availability:', available);
        
        // Make PATCH request to update isAvailable
        return this.http
          .patch<Driver>(`${this.driverUrl}/${driver.id}`, {
            isAvailable: available,
          })
          .pipe(
            map((updatedDriver) => {
              console.log('Successfully updated driver availability:', updatedDriver);
              
              // Update local driver state after successful API call
              const currentDriver = this.drive.value;
              this.drive.next({
                ...currentDriver,
                isAvailable: available
              });
              
              return {
                status: 'success',
                message: 'Availability updated successfully.',
              };
            }),
            catchError((error) => {
              console.error('Error updating availability:', error);
              console.error('PATCH URL was:', `${this.driverUrl}/${driver.id}`);
              console.error('PATCH payload was:', { isAvailable: available });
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

  getDriverByAppId(driverId: string): Observable<Driver> {
    console.log('Fetching driver by app ID:', driverId);
    return this.http
      .get<Driver[]>(`${this.driverUrl}?driverId=${driverId}`)
      .pipe(
        map((drivers) => {
          if (drivers.length > 0) {
            return drivers[0];
          } else {
            console.error('Driver not found with app ID:', driverId);
            throw new Error('Driver not found');
          }
        }),
        catchError((error) => {
          console.error('Error fetching driver by app ID:', error);
          throw error;
        })
      );
  }

  updateDriverDetails(
    driverId: string,
    driver: Driver
  ): Observable<ResponseStatus> {
    console.log('Updating driver details:', driver, driverId);

    return this.getDriverByAppId(driverId).pipe(
      switchMap((existingDriver) => {
        if (!existingDriver || !existingDriver.id) {
          return of({
            status: 'error',
            message: 'Driver not found.',
          });
        }

        return this.http
          .patch<ResponseStatus>(
            `${this.driverUrl}/${existingDriver.id}`,
            driver
          )
          .pipe(
            tap(() => {
              this.setDriver({ ...existingDriver, ...driver });
            }),
            map(() => ({
              status: 'success',
              message: 'User details updated successfully.',
            })),
            catchError((error) => {
              console.error('Error updating driver:', error);
              return of({
                status: 'error',
                message: 'Failed to update user details.',
              });
            })
          );
      }),
      catchError((error) => {
        console.error('Error fetching driver for update:', error);
        return of({
          status: 'error',
          message: 'Failed to fetch user for update.',
        });
      })
    );
  }

  deleteDriver(driverId: string): Observable<ResponseStatus> {
    console.log('Deleting driver:', driverId);

    return this.getDriverByAppId(driverId).pipe(
      switchMap((existingDriver) => {
        if (!existingDriver || !existingDriver.id) {
          return of({
            status: 'error',
            message: 'Driver not found.',
          });
        }

        return this.http.delete(`${this.driverUrl}/${existingDriver.id}`).pipe(
          map(() => ({
            status: 'success',
            message: 'Driver deleted successfully.',
          })),
          catchError((error) => {
            console.error('Error deleting driver:', error);
            return of({
              status: 'error',
              message: 'Failed to delete driver.',
            });
          })
        );
      }),
      catchError((error) => {
        console.error('Error fetching driver for deletion:', error);
        return of({
          status: 'error',
          message: 'Failed to fetch user for deletion.',
        });
      })
    );
  }
}
