import { Component, NgZone, ChangeDetectorRef } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ResponseStatus } from '../../../models/response-status';
import { RideService } from '../../../services/ride-service';
import { CommonModule } from '@angular/common';
import { Ride } from '../../../models/ride';
import { Skeleton } from 'primeng/skeleton';
import { Router } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { Dialog } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { take } from 'rxjs';

@Component({
  selector: 'app-booking-confirmation-modal',
  imports: [Dialog, ButtonModule, CommonModule, Skeleton, ToastModule],
  templateUrl: './booking-confirmation-modal.html',
  styleUrls: ['./booking-confirmation-modal.scss'],
})
export class BookingConfirmationModal {
  visible: boolean = false;
  loading: boolean = true;
  ride: Ride = {
    pickupLocation: '',
    dropLocation: '',
    fare: 0,
    distance: 0,
    userId: '',
    carSeater: '',
    status: 'PENDING',
    bookingDate: '',
    bookingTime: '',
    immediateBooking: false,
  };

  constructor(
    private rideService: RideService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private ngZone: NgZone
  ) {}

  openModal(): void {
    this.visible = true;
  }

  closeModal(): void {
    this.visible = false;
    this.loading = true;
  }

  confirmBooking(): void {
    this.loading = true;
    this.rideService.bookRide(this.ride).subscribe({
      next: (response: ResponseStatus) => {
        console.log('Booking response:', response);
        if (response.status === 'success') {
          this.rideService.getRide().subscribe((ride) => {
            this.ride = ride;
          });
          this.messageService.add({
            severity: response.status,
            summary: response.message,
            detail: 'Your ride has been booked successfully!',
          });
          console.log(
            'Redirecting to ride confirmation page...',
            this.ride.rideId
          );
          this.router.navigate(['/user/ride-confirmation'], {
            queryParams: { rideId: this.ride.rideId },
          });
          console.log('Navigation command executed.');
        }
        this.closeModal();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Booking error:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Booking failed',
          detail:
            (err.error && err.error.message) ||
            'There was an error booking your ride.',
        });
        this.rideService.resetRide();
        this.closeModal();
        setTimeout(() => {
          this.router.navigate(['/user']);
        }, 1500);
        this.loading = false;
        this.cdr.detectChanges();
      },
      complete: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  // ...existing code...
  // confirmBooking(): void {
  //   this.loading = true;

  //   this.rideService.bookRide(this.ride).subscribe({
  //     next: (response: ResponseStatus) => {
  //       console.log('Booking response:', response);

  //       const success = response.status === 'success';
  //       const message =
  //         response.message || (success ? 'Ride booked' : 'Booking failed');

  //       this.messageService.add({
  //         severity: response.status,
  //         summary: message,
  //         detail: response.message,
  //       });

  //       if (success) {
  //         this.router.navigate(['/user/ride-confirmation'], {
  //           queryParams: { rideId: this.ride.rideId },
  //         });
  //       } else {
  //         this.rideService.resetRide();
  //         this.router.navigate(['/user']);
  //       }

  //       this.closeModal();
  //       this.cdr.detectChanges();
  //     },
  //     error: (err) => {
  //       console.error('Booking error:', err);
  //       const errMsg = err?.error?.message || err?.message || 'Booking failed';

  //       this.messageService.add({
  //         severity: 'error',
  //         summary: 'Booking failed',
  //         detail: errMsg,
  //       });

  //       this.rideService.resetRide();
  //       this.closeModal();
  //       this.router.navigate(['/user']);
  //       this.cdr.detectChanges();
  //     },
  //     complete: () => {
  //       this.loading = false;
  //       this.cdr.detectChanges();
  //     },
  //   });
  // }

  // ...existing code...

  closeAfterDelay(): void {
    setTimeout(() => {
      this.visible = false;
      this.cdr.detectChanges();
    }, 1000);
  }

  cancelBooking(): void {
    this.messageService.add({
      severity: 'warn',
      summary: 'Booking Cancelled',
      detail: 'Your booking has been cancelled.',
    });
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
    this.router.navigate(['/user']);
    this.cdr.detectChanges();
  }

  showModal(distance: number): void {
    this.ngZone.runOutsideAngular(() => {
      this.rideService.ride$.pipe(take(1)).subscribe((ride: Ride) => {
        this.ngZone.run(() => {
          this.ride = ride;
          this.ride.distance = distance;
          this.ride.fare = Number(
            this.calculateFare(distance, ride.carSeater).toFixed(2)
          );
          this.openModal();
          this.loading = false;
          this.cdr.detectChanges();
        });
      });
    });
  }

  calculateFare(distance: number, carSeater: string): number {
    const baseFare = 50;
    switch (carSeater) {
      case '4-':
        return baseFare + distance * 10;
      case '5':
        return baseFare + distance * 12;
      case '7':
        return baseFare + distance * 15;
      default:
        return baseFare + distance * 8;
    }
  }
}
