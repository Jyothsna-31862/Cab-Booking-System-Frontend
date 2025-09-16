import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, BehaviorSubject, tap, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { Driver } from '../models/driver';
import { ResponseStatus } from '../models/response-status';

@Injectable({
  providedIn: 'root',
})
export class DriverService {
  private driverUrl = 'http://localhost:3000/drivers';

  private driver = new BehaviorSubject<Driver>({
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
    return this.http
      .post<ResponseStatus>(
        'http://localhost:8082/api/auth/register-driver',
        driver
      )
      .pipe(
        tap((response) => console.log('Raw response from backend:', response)),
        map((response) => ({
          status: response.status,
          message: response.message,
        })),
        catchError((response) =>
          of({
            status: response.status,
            message: response.error.message,
          })
        )
      );
  }

  generateUniqueId(): string {
    return 'driver-' + Math.random().toString(36).substr(2, 9);
  }

  setDriver(driver: Driver) {
    localStorage.setItem('user', JSON.stringify(driver));
    this.driver.next(driver);
  }

  getDriver(): Observable<Driver> {
    return this.driver.asObservable();
  }

  getDriverById(driverId: string): Observable<Driver> {
    return this.http
      .get<Driver>(`http://localhost:8081/api/drivers/${driverId}`)
      .pipe(
        tap((response) => console.log('Raw response from backend:', response)),
        map((response) => {
          if (response) {
            return {
              driverId: response.driverId,
              fullName: response.fullName,
              email: response.email,
              phone: response.phone,
              carSeater: response.carSeater,
              isAvailable: response.isAvailable,
              vehicleNumber: response.vehicleNumber,
              vehicleName: response.vehicleName,
              licenceNumber: response.licenceNumber,
              gender: response.gender,
              rating: response.rating,
              role: response.role,
            };
          } else {
            throw new Error('Driver data missing in response');
          }
        }),
        tap((driver) => console.log('Driver fetched successfully:', driver)),
        catchError((error) => {
          console.error('Error fetching driver with ID:', driverId, error);
          return of({
            driverId: '',
            fullName: '',
            email: '',
            phone: '',
            carSeater: '',
            isAvailable: false,
            vehicleNumber: '',
            vehicleName: '',
            licenceNumber: '',
            gender: '',
            rating: 0,
            role: 'driver',
          });
        })
      );
  }

  getAvailableDriverId(carSeater: string): Observable<string> {
    return this.http
      .get<Driver>(`http://localhost:8081/api/drivers/available`, {
        params: { carSeater },
      })
      .pipe(
        tap((response) => console.log('Raw response from backend:', response)),
        map((response) => {
          if (response && response.driverId) {
            return response.driverId;
          }
          return '';
        }),
        catchError((error) => {
          console.error('Error fetching available driver:', error);
          return of('');
        })
      );
  }

  getDriverId(): string {
    return this.driver.value.driverId || '';
  }

  setAvailability(driverId: string): Observable<ResponseStatus> {
    console.log('for driver:', driverId);
    return this.http
      .patch<Driver>(`http://localhost:8081/api/drivers/status/${driverId}`, {})
      .pipe(
        tap((response) => {
          console.log('Raw response from backend:', response);
          this.setDriver(response);
        }),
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

    // console.log('Setting availability to:', available, 'for driver:', driverId);
    // return this.http.get<Driver[]>(this.driverUrl).pipe(
    //   switchMap((drivers: Driver[]) => {
    //     console.log('Found drivers:', drivers.length);
    //     const driver = drivers.find((d) => d.driverId === driverId);

    //     if (!driver) {
    //       console.error('Driver not found with driverId:', driverId);
    //       return of({
    //         status: 'error',
    //         message: 'Driver not found.',
    //       });
    //     }

    //     console.log(
    //       'Found driver:',
    //       driver.fullName,
    //       'with database ID:',
    //       driver.id
    //     );
    //     console.log(
    //       'Current availability:',
    //       driver.isAvailable,
    //       '→ New availability:',
    //       available
    //     );

    //     return this.http
    //       .patch<Driver>(`${this.driverUrl}/${driver.id}`, {
    //         isAvailable: available,
    //       })
    //       .pipe(
    //         map((updatedDriver) => {
    //           console.log(
    //             'Successfully updated driver availability:',
    //             updatedDriver
    //           );

    //           // Update local driver state after successful API call
    //           const currentDriver = this.driver.value;
    //           this.driver.next({
    //             ...currentDriver,
    //             isAvailable: available,
    //           });

    //           return {
    //             status: 'success',
    //             message: 'Availability updated successfully.',
    //           };
    //         }),
    //         catchError((error) => {
    //           console.error('Error updating availability:', error);
    //           console.error('PATCH URL was:', `${this.driverUrl}/${driver.id}`);
    //           console.error('PATCH payload was:', { isAvailable: available });
    //           return of({
    //             status: 'error',
    //             message: 'Failed to update availability.',
    //           });
    //         })
    //       );
    //   }),
    //   catchError((error) => {
    //     console.error('Error fetching drivers:', error);
    //     return of({
    //       status: 'error',
    //       message: 'Failed to fetch driver data.',
    //     });
    //   })
    // );
  }

  getDriverByAppId(driverId: string): Observable<Driver | undefined> {
    console.log('Fetching driver by app ID:', driverId);
    return this.http
      .get<Driver[]>(`${this.driverUrl}?driverId=${driverId}`)
      .pipe(
        map((drivers) => drivers[0]),
        catchError((error) => {
          console.error('Error fetching driver by app ID:', error);
          return throwError(() => error);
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
              message: 'Driver details updated successfully.',
            })),
            catchError((error) => {
              console.error('Error updating driver:', error);
              return of({
                status: 'error',
                message: 'Failed to update driver details.',
              });
            })
          );
      }),
      catchError((error) => {
        console.error('Error fetching driver for update:', error);
        return of({
          status: 'error',
          message: 'Failed to fetch driver for update.',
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
          message: 'Failed to fetch driver for deletion.',
        });
      })
    );
  }
}
