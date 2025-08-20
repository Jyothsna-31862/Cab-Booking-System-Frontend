import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { Ride } from '../models/ride';
import { ResponseStatus } from '../models/response-status';
import { UserService } from './user-service';
import { DriverService } from './driver-service';

@Injectable({ providedIn: 'root' })
export class RideService {
  constructor(
    private http: HttpClient,
    private userService: UserService,
    private driverService: DriverService
  ) {}

  private baseUrl = 'http://localhost:3000/rides';

  private rideSubject = new BehaviorSubject<Ride>({
    rideId: '',
    userId: '',
    driverId: '',
    pickupLocation: '',
    dropLocation: '',
    bookingDate: '',
    bookingTime: '',
    immediateBooking: false,
    carSeater: '',
    status: 'pending',
    fare: 0,
    distance: 0,
  });
  private pickupLocation: [number, number] = [0, 0];
  private destinationLocation: [number, number] = [0, 0];
  ride$ = this.rideSubject.asObservable();

  generateUniqueId(): string {
    return 'ride-' + Math.random().toString(36).substr(2, 9);
  }

  setRide(ride: Ride): void {
    this.rideSubject.next(ride);
  }

  setRideById(rideId: string): Observable<Ride | null> {
    return this.http.get<Ride[]>(this.baseUrl).pipe(
      map((rides) => rides.find((r) => r.rideId === rideId) || null),
      switchMap((ride) => {
        if (!ride) {
          console.warn('Ride not found');
          return of(null);
        }

        this.setRide(ride);

        return this.getLocationByName(ride.pickupLocation).pipe(
          switchMap((pickup) => {
            this.pickupLocation = pickup;
            return this.getLocationByName(ride.dropLocation).pipe(
              map((drop) => {
                this.destinationLocation = drop;
                return ride;
              })
            );
          })
        );
      }),
      catchError((error) => {
        console.error('Error fetching ride:', error);
        return of(null);
      })
    );
  }

  setRideLocations(pickup: [number, number], drop: [number, number]): void {
    this.pickupLocation = pickup;
    this.destinationLocation = drop;
  }

  getRide(): Observable<Ride> {
    return this.ride$.pipe(
      map((ride) => {
        if (ride) {
          return ride;
        }
        throw new Error('No ride found');
      })
    );
  }

  resetRide(): void {
    this.rideSubject.next({
      rideId: '',
      userId: '',
      driverId: '',
      pickupLocation: '',
      dropLocation: '',
      bookingDate: '',
      bookingTime: '',
      immediateBooking: false,
      carSeater: '',
      status: 'pending',
      fare: 0,
      distance: 0,
    } as Ride);
  }

  getRideLocations(): {
    pickupLocation: [number, number];
    dropLocation: [number, number];
  } {
    return {
      pickupLocation: this.pickupLocation,
      dropLocation: this.destinationLocation,
    };
  }

  getLocations(): Observable<
    { Area: string; Location: string; Latitude: number; Longitude: number }[]
  > {
    return this.http
      .get<
        {
          Area: string;
          Location: string;
          Latitude: number;
          Longitude: number;
        }[]
      >(`http://localhost:3000/locations`)
      .pipe(
        map((locations) =>
          locations.map((location) => ({
            Area: location.Area,
            Location: location.Location,
            Latitude: location.Latitude,
            Longitude: location.Longitude,
          }))
        )
      );
  }

  getLocationByName(name: string): Observable<[number, number]> {
    const formattedName = name.trim().toLocaleLowerCase();
    return this.getLocations().pipe(
      map((locations) => {
        const location = locations.find(
          (loc) =>
            loc.Location.toLocaleLowerCase() === formattedName ||
            loc.Area.toLocaleLowerCase() === formattedName
        );
        if (location) {
          return [location.Longitude, location.Latitude] as [number, number];
        }
        return [0, 0] as [number, number];
      })
    );
  }

  bookRide(ride: Ride): Observable<ResponseStatus> {
    return this.driverService.getAvailableDriverId(ride.carSeater).pipe(
      switchMap((driverId) => {
        if (!driverId) {
          return of({
            status: 'error',
            message: 'No available driver found',
          });
        }

        const completeRide: Ride = {
          ...ride,
          rideId: this.generateUniqueId(),
          driverId,
          userId: this.userService.getUserId(),
        };

        console.log('Ride ready to set with driverId:', driverId);
        this.setRide(completeRide);

        return this.http.post<Ride>(this.baseUrl, completeRide).pipe(
          map(() => ({
            status: 'success',
            message: 'Ride booked successfully.',
          })),
          catchError((error) => {
            console.error('Error booking ride:', error);
            return of({
              status: 'error',
              message: 'Failed to book ride.',
            });
          })
        );
      })
    );
  }

  // bookRide(ride: Ride): Observable<ResponseStatus> {
  //   return this.driverService.getAvailableDriverId(ride.carSeater).pipe(
  //     map((driverId) => {
  //       if (!driverId) {
  //         console.error('No available driver found');
  //         return of({
  //           status: 'error',
  //           message: 'No available driver found',
  //         });
  //       }

  //       const completeRide: Ride = {
  //         ...ride,
  //         rideId: this.generateUniqueId(),
  //         driverId,
  //         userId: this.userService.getUserId(),
  //       };

  //       console.log('Ride ready to set with driverId:', driverId);
  //       this.setRide(completeRide);
  //       return completeRide;
  //     }),
  //     switchMap((rideWithDriverId) =>
  //       this.http.post<Ride>(this.baseUrl, rideWithDriverId).pipe(
  //         map(() => ({
  //           status: 'success',
  //           message: 'Ride booked successfully.',
  //         })),
  //         catchError((error) => {
  //           console.error('Error booking ride:', error);
  //           return of({
  //             status: 'error',
  //             message: 'Failed to book ride.',
  //           });
  //         })
  //       )
  //     )
  //   );
  // }

  getRides(): Observable<Ride[]> {
    return this.http.get<Ride[]>(this.baseUrl).pipe(
      map((rides) =>
        rides.filter((ride) => ride.userId === this.userService.getUserId())
      ),
      catchError((error) => {
        console.error('Error fetching rides:', error);
        return of([]);
      })
    );
  }

  getRidesForDriver(): Observable<Ride[]> {
    return this.http.get<Ride[]>(this.baseUrl).pipe(
      map((rides) =>
        rides.filter(
          (ride) => ride.driverId === this.driverService.getDriverId()
        )
      ),
      catchError((error) => {
        console.error('Error fetching rides:', error);
        return of([]);
      })
    );
  }

  getRideByRideId(rideId: string): Observable<Ride> {
    return this.http.get<Ride[]>(this.baseUrl).pipe(
      map((rides) => {
        const ride = rides.find((r) => r.rideId === rideId);
        if (ride) {
          console.log('Ride found:', ride);
          this.setRide(ride);
          return ride;
        } else {
          console.error(
            'Ride not found with ID:',
            this.rideSubject.value.rideId
          );
          throw new Error('Ride not found');
        }
      })
    );
  }

  cancelRideById(rideId: string): Observable<ResponseStatus> {
    return this.getRideByRideId(rideId).pipe(
      switchMap((ride) => {
        return this.http
          .patch(`${this.baseUrl}/${ride.id}`, {
            status: 'cancelled',
          })
          .pipe(
            map(() => ({
              status: 'success',
              message: 'Ride cancelled successfully.',
            })),
            catchError((error) => {
              console.error('Error cancelling ride:', error);
              return of({
                status: 'error',
                message: 'Failed to cancel ride.',
              });
            })
          );
      })
    );
  }

  startRide(rideId: string): Observable<ResponseStatus> {
    return this.getRideByRideId(rideId).pipe(
      switchMap((ride) => {
        return this.http
          .patch<ResponseStatus>(`${this.baseUrl}/${ride.id}`, {
            status: 'ongoing',
          })
          .pipe(
            map((response) => ({
              status: 'success',
              message: 'Ride started successfully.',
            })),
            catchError((error) => {
              console.error('Error starting ride:', error);
              return of({
                status: 'error',
                message: 'Failed to start ride.',
              });
            })
          );
      })
    );
  }

  endRide(rideId: string): Observable<ResponseStatus> {
    return this.getRideByRideId(rideId).pipe(
      switchMap((ride) => {
        return this.http
          .patch<ResponseStatus>(`${this.baseUrl}/${ride.id}`, {
            status: 'completed',
          })
          .pipe(
            map((response) => ({
              status: 'success',
              message: 'Ride ended successfully.',
            })),
            catchError((error) => {
              console.error('Error ending ride:', error);
              return of({
                status: 'error',
                message: 'Failed to end ride.',
              });
            })
          );
      })
    );
  }

  getRideId(): string {
    return this.rideSubject.value.rideId || '';
  }
}
