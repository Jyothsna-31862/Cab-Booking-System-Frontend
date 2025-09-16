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

  getLocations(): Observable<Location[]> {
    return this.http
      .get<Location[]>('http://localhost:8086/api/locations')
      .pipe(
        catchError((error) => {
          console.error('Error fetching locations:', error);
          return of([]);
        })
      );
    // return this.http.get<Location[]>(`http://localhost:8086/locations`).pipe(
    //   map((locations) =>
    //     locations.map((location) => ({
    //       locationId: location.locationId,
    //       area: location.area,
    //       location: location.location,
    //       latitude: location.latitude,
    //       longitude: location.longitude,
    //     }))
    //   )
    // );
  }

  getLocationByName(name: string): Observable<[number, number]> {
    const formattedName = name.trim().toLocaleLowerCase();
    // return this.getLocations().pipe(
    //   map((locations) => {
    //     const location = locations.find(
    //       (loc) =>
    //         loc.location.toLocaleLowerCase() === formattedName ||
    //         loc.area.toLocaleLowerCase() === formattedName
    //     );
    //     if (location) {
    //       return [location.longitude, location.latitude] as [number, number];
    //     }
    //     return [0, 0] as [number, number];
    //   })
    // );

    return this.http
      .get<Location>(
        `http://localhost:8086/api/locations/${encodeURIComponent(
          formattedName
        )}`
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
          driverId,
          userId: this.userService.getUserId(),
        };

        console.log('Ride ready to set with driverId:', driverId);
        this.setRide(completeRide);

        return this.http
          .post<Ride>('http://localhost:8083/api/rides/book', completeRide)
          .pipe(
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

  // Get pending ride requests for drivers
  getPendingRideRequests(): Observable<Ride[]> {
    return this.http.get<Ride[]>(this.baseUrl).pipe(
      map((rides) => rides.filter((ride) => ride.status === 'pending')),
      catchError((error) => {
        console.error('Error fetching pending ride requests:', error);
        return of([]);
      })
    );
  }

  // Get accepted but not completed rides for ride requests page
  getAcceptedRides(driverId: string): Observable<Ride[]> {
    return this.http.get<Ride[]>(this.baseUrl).pipe(
      map((rides) =>
        rides.filter(
          (ride) => ride.status === 'accepted' && ride.driverId === driverId
        )
      ),
      catchError((error) => {
        console.error('Error fetching accepted rides:', error);
        return of([]);
      })
    );
  }

  // Accept a ride request by driver
  acceptRideRequest(
    rideId: string,
    driverId: string
  ): Observable<ResponseStatus> {
    return this.http.get<Ride[]>(this.baseUrl).pipe(
      map((rides) => rides.find((r) => r.rideId === rideId)),
      switchMap((ride) => {
        if (!ride) {
          throw new Error('Ride not found');
        }

        return this.http
          .patch(`${this.baseUrl}/${ride.id}`, {
            driverId: driverId,
            status: 'accepted',
          })
          .pipe(
            map(() => ({
              status: 'success',
              message: 'Ride request accepted successfully.',
            })),
            catchError((error) => {
              console.error('Error accepting ride request:', error);
              return of({
                status: 'error',
                message: 'Failed to accept ride request.',
              });
            })
          );
      })
    );
  }

  // Decline a ride request by driver
  declineRideRequest(rideId: string): Observable<ResponseStatus> {
    return this.http.get<Ride[]>(this.baseUrl).pipe(
      map((rides) => rides.find((r) => r.rideId === rideId)),
      switchMap((ride) => {
        if (!ride) {
          throw new Error('Ride not found');
        }

        return this.http
          .patch(`${this.baseUrl}/${ride.id}`, {
            status: 'cancelled',
          })
          .pipe(
            map(() => ({
              status: 'success',
              message: 'Ride request declined.',
            })),
            catchError((error) => {
              console.error('Error declining ride request:', error);
              return of({
                status: 'error',
                message: 'Failed to decline ride request.',
              });
            })
          );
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

  // Get all rides for a specific driver
  getDriverRides(driverId: string): Observable<Ride[]> {
    return this.http.get<Ride[]>(this.baseUrl).pipe(
      map((rides) => rides.filter((ride) => ride.driverId === driverId)),
      catchError((error) => {
        console.error('Error fetching driver rides:', error);
        return of([]);
      })
    );
  }

  // Get driver statistics for dashboard
  getDriverStats(driverId: string): Observable<any> {
    return this.getDriverRides(driverId).pipe(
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
