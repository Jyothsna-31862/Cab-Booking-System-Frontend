import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject, tap, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Driver } from '../models/driver';
import { ResponseStatus } from '../models/response-status';

@Injectable({
  providedIn: 'root',
})
export class DriverService {
  private baseUrl = 'http://localhost:8088/api/drivers';
  private authUrl = 'http://localhost:8088/api/auth';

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
      .post<ResponseStatus>(`${this.authUrl}/register-driver`, driver)
      .pipe(
        tap((res) => console.log('Driver registration request sent', res)),
        catchError((error) => {
          console.log('Driver registration failed', error);
          return of(error.error);
        })
      );
  }

  setDriver(driver: Driver) {
    localStorage.setItem('user', JSON.stringify(driver));
    this.driver.next(driver);
  }

  getDriver(): Observable<Driver> {
    return this.driver.asObservable();
  }

  getDriverById(driverId: string): Observable<Driver> {
    return this.http.get<Driver>(`${this.baseUrl}/${driverId}`).pipe(
      tap((res) => console.log('Driver fetched by ID', res)),
      catchError((error) => {
        console.log('Failed to fetch driver by ID', error);
        return throwError(() => error);
      })
    );
  }

  getAvailableDriverId(carSeater: string): Observable<string> {
    return this.http
      .get<Driver>(`${this.baseUrl}/available`, {
        params: { carSeater },
      })
      .pipe(
        tap((res) => console.log('Available driver fetched', res)),
        map((response) => {
          if (response && response.driverId) {
            return response.driverId;
          }
          return '';
        }),
        catchError((error) => {
          console.log('Failed to fetch available driver', error);
          return throwError(() => error);
        })
      );
  }

  setAvailability(driverId: string): Observable<any> {
    return this.http.patch<any>(`${this.baseUrl}/status/${driverId}`, {}).pipe(
      tap((res) => {
        console.log('Driver availability updated', res);
        if (res && res.data) {
          this.setDriver(res.data);
        }
      }),
      catchError((error) => {
        console.log('Failed to update driver availability', error);
        return of(error.error);
      })
    );
  }

  updateDriverDetails(driverId: string, driver: Driver): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${driverId}`, driver).pipe(
      tap((res) => {
        console.log('Driver details updated', res);
        if (res && res.data) {
          this.setDriver(res.data);
        }
      }),
      catchError((error) => {
        console.log('Failed to update driver details', error);
        return of(error.error);
      })
    );
  }

  deleteDriver(email: string): Observable<any> {
    return this.http.delete<any>(`${this.authUrl}/delete/${email}`).pipe(
      tap((res) => console.log('Driver deleted', res)),
      catchError((error) => {
        console.log('Failed to delete driver', error);
        return of(error.error);
      })
    );
  }

  getDriverId(): string {
    return this.driver.value.driverId || '';
  }
}
