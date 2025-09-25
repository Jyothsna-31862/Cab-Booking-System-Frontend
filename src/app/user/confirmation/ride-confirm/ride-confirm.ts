import { UserService } from './../../../services/user-service';
import { SkeletonModule } from 'primeng/skeleton';
import { Component, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { TimelineModule } from 'primeng/timeline';
import { RatingModule } from 'primeng/rating';
import { FormsModule } from '@angular/forms';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DrawerModule } from 'primeng/drawer';
import { Ride } from '../../../models/ride';
import { Driver } from '../../../models/driver';
import { DriverService } from '../../../services/driver-service';
import { RideService } from '../../../services/ride-service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { InputOtpModule } from 'primeng/inputotp';

@Component({
  selector: 'app-ride-confirm',
  standalone: true,
  imports: [
    AvatarModule,
    AvatarGroupModule,
    CommonModule,
    OverlayBadgeModule,
    CardModule,
    DividerModule,
    ButtonModule,
    TimelineModule,
    RatingModule,
    InputOtpModule,
    FormsModule,
    ProgressSpinnerModule,
    DrawerModule,
    SkeletonModule,
    ToastModule,
  ],
  templateUrl: './ride-confirm.html',
  styleUrl: './ride-confirm.scss',
})
export class RideConfirm {
  constructor(
    private rideService: RideService,
    private driverService: DriverService,
    private cdr: ChangeDetectorRef,
    private messageService: MessageService,
    private userService: UserService,
    private router: Router,
    private ngZone: NgZone
  ) {}

  isLoading: boolean = true;
  visibility: boolean = false;
  paymentMethodVisibility: boolean = false;

  selectedReason = '';
  reasons = [
    'Change of plans',
    'Found alternative transport',
    'Too expensive',
    'Driver delayed',
    'Driver didn’t contact',
    'Unexpected emergency',
    'Booked by mistake',
    'Need to reschedule',
    'Ride taking too long to arrive',
    'Other',
  ];

  driver: Driver = {
    fullName: '',
    email: '',
    phone: '',
    vehicleNumber: '',
    vehicleName: '',
    licenceNumber: '',
    carSeater: '',
    gender: '',
    rating: 0,
    isAvailable: false,
    role: 'driver',
  };

  ride: Ride = {
    pickupLocation: '',
    dropLocation: '',
    fare: 0,
    distance: 0,
    userId: '',
    carSeater: '',
    bookingDate: '',
    bookingTime: '',
    immediateBooking: false,
  };

  code: number = 0;
  events: any[] = [];

  ngOnInit(): void {
    this.rideService.ride$.pipe().subscribe((ride: Ride) => {
      this.isLoading = true;
      this.ride = ride;

      this.userService.getUserCode().subscribe((code: number) => {
        this.code = code;
        console.log('User Code:', this.code);
        this.cdr.detectChanges();
      });
      this.events = [
        {
          status: 'Pick up location',
          location: ride.pickupLocation,
          icon: 'pi pi-map-marker',
          color: '#2596be',
        },
        {
          status: 'Drop location',
          location: ride.dropLocation,
          icon: 'pi pi-map-marker',
          color: '#2596be',
        },
      ];

      if (ride.driverId) {
        this.fetchDriver(ride.driverId);
      }
    });
  }

  fetchDriver(driverId: string): void {
    this.driverService.getDriverById(driverId).subscribe({
      next: (driver: Driver) => {
        this.ngZone.run(() => {
          this.driver = driver;
          this.isLoading = false;
          this.cdr.detectChanges();
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.messageService.add({
            severity: 'error',
            summary: 'Driver Not Found',
            detail: 'Unable to fetch driver details.',
          });
          this.isLoading = false;
          this.cdr.detectChanges();
        });
      },
    });
  }

  // confirmCancel() {
  //   if (!this.selectedReason) {
  //     this.messageService.add({
  //       severity: 'warn',
  //       summary: 'Select Reason',
  //       detail: 'Reason for cancellation is missing',
  //     });
  //     return;
  //   }

  //   this.rideService
  //     .cancelRideById(this.ride.rideId || '', this.selectedReason)
  //     .subscribe({
  //       next: () => {
  //         this.messageService.add({
  //           severity: 'success',
  //           summary: 'Booking Cancelled',
  //           detail: 'Your booking has been cancelled.',
  //         });
  //         this.rideService.resetRide();
  //         this.ride = {
  //           pickupLocation: '',
  //           dropLocation: '',
  //           fare: 0,
  //           distance: 0,
  //           userId: '',
  //           carSeater: '',
  //           bookingDate: '',
  //           status: 'PENDING',
  //           bookingTime: '',
  //           immediateBooking: false,
  //         };
  //         this.visibility = false;
  //         this.cdr.detectChanges();
  //         setTimeout(() => {
  //           this.messageService.clear();
  //           this.router.navigate(['/user']);
  //         }, 2000);
  //       },
  //       error: (error) => {
  //         console.error('Error cancelling ride:', error);
  //         this.messageService.add({
  //           severity: 'error',
  //           summary: 'Cancellation Failed',
  //           detail: 'There was an error cancelling your booking.',
  //         });
  //       },
  //     });
  // }

  // ...existing code...
  confirmCancel() {
    if (!this.selectedReason) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Select Reason',
        detail: 'Reason for cancellation is missing',
      });
      return;
    }

    this.rideService
      .cancelRideById(this.ride.rideId || '', this.selectedReason)
      .subscribe({
        next: (response: any) => {
          const success = response?.status === 'success';

          this.messageService.add({
            severity: success ? 'success' : 'error',
            summary:
              response.message ||
              (success ? 'Booking Cancelled' : 'Cancellation Failed'),
            detail:
              response.message ||
              (success
                ? 'Your booking has been cancelled.'
                : 'There was an error cancelling your booking.'),
          });

          if (success) {
            this.rideService.resetRide();
            this.ride = {
              pickupLocation: '',
              dropLocation: '',
              fare: 0,
              distance: 0,
              userId: '',
              carSeater: '',
              bookingDate: '',
              status: 'PENDING',
              bookingTime: '',
              immediateBooking: false,
            };
            this.visibility = false;
            this.cdr.detectChanges();
            setTimeout(() => {
              this.messageService.clear();
              this.router.navigate(['/user']);
            }, 1500);
          }
        },
        error: (error) => {
          console.error('Error cancelling ride:', error);
          const errMsg =
            error?.error?.message ||
            'There was an error cancelling your booking.';
          this.messageService.add({
            severity: 'error',
            summary: 'Cancellation Failed',
            detail: errMsg,
          });
        },
      });
  }

  // ...existing code...

  rateDriver() {
    setTimeout(() => {
      this.router.navigate(['/user/rating'], {
        queryParams: { rideId: this.ride.rideId, driverId: this.ride.driverId },
      });
    }, 1000);
  }

  paymentMethods: string[] = ['Credit Card/Debit Card', 'UPI', 'Cash'];
  selectedMethod: string = '';

  confirmPaymentMethod() {
    console.log('Selected Payment Method:', this.selectedMethod);
    switch (this.selectedMethod) {
      case 'Credit Card/Debit Card':
        setTimeout(() => {
          this.router.navigate(['/user/payments/card'], {
            queryParams: { rideId: this.ride.rideId },
          });
        }, 1000);
        break;
      case 'UPI':
        setTimeout(() => {
          this.router.navigate(['/user/payments/upi-cash'], {
            queryParams: { rideId: this.ride.rideId },
          });
        }, 1000);
        break;
      case 'Cash':
        setTimeout(() => {
          this.router.navigate(['/user/payments/upi-cash'], {
            queryParams: { rideId: this.ride.rideId },
          });
        }, 1000);
        break;
      default:
        console.error('Invalid payment method selected');
    }
  }

  viewPayment() {
    this.paymentMethodVisibility = true;
    this.cdr.detectChanges();
  }
}
