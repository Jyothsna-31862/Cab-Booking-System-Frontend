import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';
import { Ride } from '../models/ride';
import { ResponseStatus } from '../models/response-status';
import { UserService } from './user-service';
import { DriverService } from './driver-service';
import { AuthService } from './auth-service';

@Injectable({ providedIn: 'root' })
export class RideService {
  constructor(
    private http: HttpClient,
    private userService: UserService,
    private driverService: DriverService,
    private authService: AuthService
  ) {}

  private baseUrl = 'http://localhost:8088/api/';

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
    status: 'PENDING',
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

  getRideById(rideId: string): Observable<Ride | null> {
    return this.http.get<Ride>(`${this.baseUrl}rides/${rideId}`).pipe(
      map((ride) => {
        if (ride) {
          this.setRide(ride);
          return ride;
        }
        return null;
      }),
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
      status: 'PENDING',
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

  getLocations(): Observable<Location[]> {
    return this.http.get<Location[]>(`${this.baseUrl}locations`).pipe(
      catchError((error) => {
        console.error('Error fetching locations:', error);
        return of([]);
      })
    );
  }

  getLocationByName(name: string): Observable<[number, number]> {
    const formattedName = name.trim().toLocaleLowerCase();

    return this.http
      .get<Location>(
        `${this.baseUrl}locations/${encodeURIComponent(formattedName)}`
      )
      .pipe(
        map((location) => {
          if (location) {
            return [location.longitude, location.latitude] as [number, number];
          }
          return [0, 0] as [number, number];
        })
      );
  }

  // bookRide(ride: Ride): Observable<ResponseStatus> {
  //   return this.driverService.getAvailableDriverId(ride.carSeater).pipe(
  //     switchMap((driverId) => {
  //       if (!driverId) {
  //         return of({
  //           status: 'error',
  //           message: 'No available driver found',
  //         });
  //       }

  //       const completeRide: Ride = {
  //         ...ride,
  //         driverId,
  //         userId: this.userService.getUserId(),
  //       };

  //       console.log('Ride ready to set with driverId:', driverId);
  //       this.setRide(completeRide);

  //       return this.http
  //         .post<Ride>(`${this.baseUrl}rides/book`, completeRide)
  //         .pipe(
  //           tap((response) => {
  //             console.log('Raw response from backend:', response);
  //             this.setRide(response);
  //           }),
  //           map(() => ({
  //             status: 'success',
  //             message: 'Ride booked successfully.',
  //           })),
  //           catchError((error) => {
  //             console.error('Error booking ride:', error);
  //             return of({
  //               status: 'error',
  //               message: 'Failed to book ride.',
  //             });
  //           })
  //         );
  //     })
  //   );
  // }

  bookRide(ride: Ride): Observable<ResponseStatus> {
    return this.driverService.getAvailableDriverId(ride.carSeater).pipe(
      switchMap((driverId) => {
        if (!driverId) {
          return of({ status: 'error', message: 'No available driver found' });
        }
        const completeRide: Ride = {
          ...ride,
          driverId,
          userId: this.userService.getUserId(),
        };
        this.setRide(completeRide);
        return this.http
          .post<any>(`${this.baseUrl}rides/book`, completeRide)
          .pipe(
            tap((response) => {
              console.log('Raw response from backend:', response);
              // if (response) {
              //   this.setRide(response);
              // }
            }),
            map((response) => ({
              status: response?.status ?? 'success',
              message: response?.message ?? 'Ride booked successfully.',
            })),
            catchError((error) =>
              of({
                status: 'error',
                message: error?.error?.message ?? 'Failed to book ride.',
              })
            )
          );
      })
    );
  }

  getRides(): Observable<Ride[]> {
    return this.http
      .get<Ride[]>(`${this.baseUrl}rides/user/${this.userService.getUserId()}`)
      .pipe(
        map((rides) => {
          if (rides) {
            return rides;
          }
          throw new Error('No rides found');
        }),
        catchError((error) => {
          console.error('Error fetching rides:', error);
          return of([]);
        })
      );
  }

  getRidesForDriver(): Observable<Ride[]> {
    return this.http
      .get<Ride[]>(
        `${this.baseUrl}rides/driver/${this.driverService.getDriverId()}`
      )
      .pipe(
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

  getPendingRideRequests(): Observable<Ride[]> {
    return this.http
      .get<Ride[]>(
        `${
          this.baseUrl
        }rides/driver/${this.driverService.getDriverId()}/pending`
      )
      .pipe(
        map((rides) => rides.filter((ride) => ride.status === 'PENDING')),
        catchError((error) => {
          console.error('Error fetching pending ride requests:', error);
          return of([]);
        })
      );
  }

  getAcceptedRides(driverId: string): Observable<Ride[]> {
    return this.http
      .get<Ride[]>(`${this.baseUrl}rides/driver/${driverId}?status=PENDING`)
      .pipe(
        map((rides) => {
          if (rides) {
            return rides;
          }
          throw new Error('No rides found');
        }),
        catchError((error) => {
          console.error('Error fetching accepted rides:', error);
          return of([]);
        })
      );
  }

  // acceptRideRequest(rideId: string): Observable<ResponseStatus> {
  //   return this.http
  //     .patch<ResponseStatus>(`${this.baseUrl}rides/status/${rideId}`, {
  //       status: 'ONGOING',
  //     })
  //     .pipe(
  //       tap((response) => console.log('Accept ride response:', response)),
  //       map(() => ({
  //         status: 'success',
  //         message: 'Ride accepted successfully.',
  //       })),
  //       catchError((error) => {
  //         console.error('Error accepting ride:', error);
  //         return of({
  //           status: 'error',
  //           message: 'Failed to accept ride.',
  //         });
  //       })
  //     );
  // }

  acceptRideRequest(rideId: string): Observable<ResponseStatus> {
    return this.http
      .patch<any>(`${this.baseUrl}rides/status/${rideId}`, {
        status: 'ONGOING',
      })
      .pipe(
        tap((response) => console.log('Accept ride response:', response)),
        map((response) => ({
          status: response?.status ?? 'success',
          message: response?.message ?? 'Ride accepted successfully.',
        })),
        catchError((error) =>
          of({
            status: 'error',
            message: error?.error?.message ?? 'Failed to accept ride.',
          })
        )
      );
  }

  // startRide(rideId: string): Observable<ResponseStatus> {
  //   return this.http
  //     .patch<ResponseStatus>(`${this.baseUrl}rides/status/${rideId}`, {
  //       status: 'ONGOING',
  //     })
  //     .pipe(
  //       tap((response) => console.log('Start ride response:', response)),
  //       map((response) => ({
  //         status: 'success',
  //         message: 'Ride started successfully.',
  //       })),
  //       catchError((error) => {
  //         console.error('Error starting ride:', error);
  //         return of({
  //           status: 'error',
  //           message: 'Failed to start ride.',
  //         });
  //       })
  //     );
  // }

  startRide(rideId: string): Observable<ResponseStatus> {
    return this.http
      .patch<any>(`${this.baseUrl}rides/status/${rideId}`, {
        status: 'ONGOING',
      })
      .pipe(
        tap((response) => console.log('Start ride response:', response)),
        map((response) => ({
          status: response?.status ?? 'success',
          message: response?.message ?? 'Ride started successfully.',
        })),
        catchError((error) =>
          of({
            status: 'error',
            message: error?.error?.message ?? 'Failed to start ride.',
          })
        )
      );
  }

  // endRide(rideId: string): Observable<ResponseStatus> {
  //   return this.http
  //     .patch<ResponseStatus>(`${this.baseUrl}rides/status/${rideId}`, {
  //       status: 'COMPLETED',
  //     })
  //     .pipe(
  //       tap((response) => console.log('End ride response:', response)),
  //       map((response) => ({
  //         status: 'success',
  //         message: 'Ride started successfully.',
  //       })),
  //       catchError((error) => {
  //         console.error('Error starting ride:', error);
  //         return of({
  //           status: 'error',
  //           message: 'Failed to start ride.',
  //         });
  //       })
  //     );
  // }

  endRide(rideId: string): Observable<ResponseStatus> {
    return this.http
      .patch<any>(`${this.baseUrl}rides/status/${rideId}`, {
        status: 'COMPLETED',
      })
      .pipe(
        tap((response) => console.log('End ride response:', response)),
        map((response) => ({
          status: response?.status ?? 'success',
          message: response?.message ?? 'Ride ended successfully.',
        })),
        catchError((error) =>
          of({
            status: 'error',
            message: error?.error?.message ?? 'Failed to end ride.',
          })
        )
      );
  }

  // declineRideRequest(rideId: string): Observable<ResponseStatus> {
  //   return this.http
  //     .patch<ResponseStatus>(`${this.baseUrl}rides/status/${rideId}`, {
  //       status: 'DECLINED',
  //     })
  //     .pipe(
  //       tap((response) => console.log('Decline ride response:', response)),
  //       map((response) => ({
  //         status: 'success',
  //         message: 'Ride declined successfully.',
  //       })),
  //       catchError((error) => {
  //         console.error('Error declining ride:', error);
  //         return of({
  //           status: 'error',
  //           message: 'Failed to decline ride.',
  //         });
  //       })
  //     );
  // }

  declineRideRequest(rideId: string): Observable<ResponseStatus> {
    return this.http
      .patch<any>(`${this.baseUrl}rides/status/${rideId}`, {
        status: 'DECLINED',
      })
      .pipe(
        map((response) => ({
          status: response?.status ?? 'success',
          message: response?.message ?? 'Ride declined successfully.',
        })),
        catchError((error) =>
          of({
            status: 'error',
            message: error?.error?.message ?? 'Failed to decline ride.',
          })
        )
      );
  }

  getRideByRideId(rideId: string): Observable<Ride> {
    return this.http.get<Ride>(`${this.baseUrl}rides/${rideId}`).pipe(
      map((ride) => {
        if (ride) {
          this.setRide(ride);
          return ride;
        }
        throw new Error('Ride not found');
      }),
      catchError((error) => {
        console.error('Error fetching ride:', error);
        throw error;
      })
    );
  }

  // cancelRideById(rideId: string, reason: string): Observable<ResponseStatus> {
  //   let role = 'user';
  //   this.authService.getRole().subscribe((r) => (role = r));
  //   console.log(role);
  //   return this.http
  //     .patch(`${this.baseUrl}rides/cancel/${rideId}`, {
  //       status: 'CANCELLED',
  //       reason: reason,
  //       cancelledBy: role,
  //     })
  //     .pipe(
  //       tap((response) => console.log('Cancel ride response:', response)),
  //       map(() => ({
  //         status: 'success',
  //         message: 'Ride cancelled successfully.',
  //       })),
  //       catchError((error) => {
  //         console.error('Error cancelling ride:', error);
  //         return of({
  //           status: 'error',
  //           message: 'Failed to cancel ride.',
  //         });
  //       })
  //     );
  // }

  cancelRideById(rideId: string, reason: string): Observable<ResponseStatus> {
    let role = 'user';
    this.authService.getRole().subscribe((r) => (role = r));
    return this.http
      .patch<any>(`${this.baseUrl}rides/cancel/${rideId}`, {
        status: 'CANCELLED',
        reason,
        cancelledBy: role,
      })
      .pipe(
        tap((response) => console.log('Cancel ride response:', response)),
        map((response) => ({
          status: response?.status ?? 'success',
          message: response?.message ?? 'Ride cancelled successfully.',
        })),
        catchError((error) =>
          of({
            status: 'error',
            message: error?.error?.message ?? 'Failed to cancel ride.',
          })
        )
      );
  }

  getRideId(): string {
    return this.rideSubject.value.rideId || '';
  }

  getDriverStats(driverId: string): Observable<any> {
    return this.getRidesForDriver().pipe(
      map((rides) => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        // Filter rides by status
        const completedRides = rides.filter(
          (ride) => ride.status === 'completed'
        );
        const cancelledRides = rides.filter(
          (ride) => ride.status === 'cancelled'
        );
        const declinedRides = rides.filter(
          (ride) => ride.status === 'declined'
        );
        const ongoingRides = rides.filter(
          (ride) => ride.status === 'ongoing' || ride.status === 'accepted'
        );

        // This month calculations
        const thisMonthRides = rides.filter((ride) => {
          const rideDate = new Date(ride.bookingDate);
          return (
            rideDate.getMonth() === currentMonth &&
            rideDate.getFullYear() === currentYear
          );
        });
        const thisMonthCompleted = thisMonthRides.filter(
          (ride) => ride.status === 'completed'
        );

        // Last 7 days calculations
        const last7DaysRides = rides.filter((ride) => {
          const rideDate = new Date(ride.bookingDate);
          return rideDate >= sevenDaysAgo;
        });
        const last7DaysCompleted = last7DaysRides.filter(
          (ride) => ride.status === 'completed'
        );

        // Calculate earnings (only from completed rides)
        const totalEarnings = completedRides.reduce(
          (sum, ride) => sum + (ride.fare || 0),
          0
        );
        const thisMonthEarnings = thisMonthCompleted.reduce(
          (sum, ride) => sum + (ride.fare || 0),
          0
        );
        const last7DaysEarnings = last7DaysCompleted.reduce(
          (sum, ride) => sum + (ride.fare || 0),
          0
        );

        // Calculate distances (only from completed rides)
        const totalDistance = completedRides.reduce(
          (sum, ride) => sum + (ride.distance || 0),
          0
        );

        // Calculate average earnings per completed ride
        const avgEarningsPerRide =
          completedRides.length > 0 ? totalEarnings / completedRides.length : 0;

        console.log('📊 Driver Stats Breakdown:');
        console.log(`Total Rides: ${rides.length}`);
        console.log(
          `✅ Completed: ${completedRides.length} (₹${totalEarnings})`
        );
        console.log(`❌ Cancelled: ${cancelledRides.length}`);
        console.log(`🚫 Declined: ${declinedRides.length}`);
        console.log(`🚗 Ongoing: ${ongoingRides.length}`);

        return {
          // Total counts
          totalRides: rides.length,
          completedRides: completedRides.length,
          cancelledRides: cancelledRides.length,
          declinedRides: declinedRides.length,
          ongoingRides: ongoingRides.length,

          // This month
          thisMonthRides: thisMonthRides.length,
          thisMonthCompleted: thisMonthCompleted.length,
          thisMonthEarnings: Math.round(thisMonthEarnings * 100) / 100,

          // Earnings (only from completed rides)
          totalEarnings: Math.round(totalEarnings * 100) / 100,
          last7DaysEarnings: Math.round(last7DaysEarnings * 100) / 100,
          avgEarningsPerRide: Math.round(avgEarningsPerRide * 100) / 100,

          // Distance
          totalDistance: Math.round(totalDistance * 100) / 100,

          // Success rates
          completionRate:
            Math.round((completedRides.length / rides.length) * 100) || 0,
          cancellationRate:
            Math.round((cancelledRides.length / rides.length) * 100) || 0,

          // For compatibility with existing code
          avgRating: 4.5, // Will be set from driver data in component
        };
      }),
      catchError((error) => {
        console.error('Error calculating driver stats:', error);
        return of({
          totalRides: 0,
          completedRides: 0,
          cancelledRides: 0,
          declinedRides: 0,
          ongoingRides: 0,
          thisMonthRides: 0,
          thisMonthCompleted: 0,
          thisMonthEarnings: 0,
          totalEarnings: 0,
          last7DaysEarnings: 0,
          avgEarningsPerRide: 0,
          totalDistance: 0,
          completionRate: 0,
          cancellationRate: 0,
          avgRating: 0,
        });
      })
    );
  }
}
