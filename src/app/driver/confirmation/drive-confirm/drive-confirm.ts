import { Component } from '@angular/core';
import { InputOtpModule } from 'primeng/inputotp';
import {
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormControl,
} from '@angular/forms';
import { MessageModule } from 'primeng/message';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CommonModule } from '@angular/common';
import { TimelineModule } from 'primeng/timeline';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { DividerModule } from 'primeng/divider';
import { SkeletonModule } from 'primeng/skeleton';
import { ChangeDetectorRef } from '@angular/core';
import { ToastModule } from 'primeng/toast';
import { Ride } from './../../../models/ride';
import { RideService } from '../../../services/ride-service';
import { UserService } from '../../../services/user-service';
import { User } from '../../../models/user';
import { ResponseStatus } from '../../../models/response-status';
import { PaymentService } from '../../../services/payment-service';
import { DrawerModule } from 'primeng/drawer';
import { Router } from '@angular/router';

@Component({
  selector: 'app-drive-confirm',
  standalone: true,
  imports: [
    InputOtpModule,
    ReactiveFormsModule,
    MessageModule,
    ButtonModule,
    ConfirmDialogModule,
    CommonModule,
    TimelineModule,
    AvatarModule,
    AvatarGroupModule,
    DividerModule,
    SkeletonModule,
    ToastModule,
    DrawerModule,
  ],
  templateUrl: './drive-confirm.html',
  styleUrl: './drive-confirm.scss',
})
export class DriveConfirm {
  constructor(
    private rideService: RideService,
    private cdr: ChangeDetectorRef,
    private messageService: MessageService,
    private userService: UserService,
    private paymentService: PaymentService,
    private router: Router
  ) {}

  rideDetails: Ride = {
    bookingDate: '',
    bookingTime: '',
    carSeater: '',
    distance: 0,
    dropLocation: '',
    fare: 0,
    immediateBooking: false,
    pickupLocation: '',
    rideId: '',
    userId: '',
    status: '',
  };

  user: User = {
    fullName: '',
    email: '',
    phone: '',
    gender: '',
  };

  visibility: boolean = false;

  selectedReason = '';
  reasons = [
    'Too Low cost',
    'User did not show up',
    'User was rude',
    'User not came to pickup point',
    'Unexpected emergency',
    'Other',
  ];

  apiStatus = {
    success: 'success',
    pending: 'PENDING',
    accepted: 'ACCEPTED',
    initial: 'initial',
  };
  status: string = this.apiStatus.initial;
  isRideOngoing: boolean = false;

  events: any[] = [];

  codeForm = new FormGroup({
    otp: new FormControl('', [
      Validators.required,
      Validators.minLength(4),
      Validators.maxLength(4),
    ]),
  });

  ngOnInit() {
    this.rideService.getRide().subscribe({
      next: (rideDetailsList) => {
        this.rideDetails = rideDetailsList;

        if (
          this.rideDetails.status === 'ONGOING' ||
          this.rideDetails.status === 'COMPLETED'
        ) {
          this.status = this.apiStatus.success;
          this.isRideOngoing = this.rideDetails.status === 'ONGOING';
        } else if (this.rideDetails.status === 'CANCELLED') {
          this.messageService.add({
            severity: 'info',
            summary: 'Ride Cancelled',
            detail: 'This ride has been cancelled.',
          });
          this.router.navigate(['/driver']);
        } else {
          this.status = this.apiStatus.initial;
        }

        this.events = [
          {
            status: this.rideDetails.pickupLocation,
            date:
              this.rideDetails.bookingDate + ' ' + this.rideDetails.bookingTime,
            icon: 'pi pi-map-marker',
            color: '#9C27B0',
            image: 'game-controller.jpg',
          },
          {
            status: this.rideDetails.dropLocation,
            date:
              this.rideDetails.bookingDate + ' ' + this.rideDetails.bookingTime,
            icon: 'pi pi-map-marker',
            color: '#673AB7',
          },
        ];
        this.userService.getUserById(this.rideDetails.userId).subscribe({
          next: (user) => {
            this.user = user;
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Error fetching user details:', error);
          },
        });
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error fetching ride details:', error);
      },
    });
  }

  onSubmitCodeForm() {
    this.status = this.apiStatus.pending;
    this.userService
      .validateCode(
        this.codeForm.value.otp || '0000',
        this.rideDetails.userId || ''
      )
      .subscribe({
        next: (response) => {
          if (response.status === 'success') {
            this.rideService
              .startRide(this.rideDetails.rideId || '')
              .subscribe({
                next: (response) => {
                  this.status = this.apiStatus.success;
                  this.rideDetails.status = 'ONGOING';
                  this.isRideOngoing = true;
                  this.messageService.add({
                    severity: 'success',
                    summary: 'Ride Started',
                    detail: 'Your ride has been successfully started.',
                  });
                  this.cdr.detectChanges();
                },
                error: (error) => {
                  console.error('Error starting ride:', error);
                  this.status = this.apiStatus.initial;
                  this.messageService.add({
                    severity: 'error',
                    summary: 'Ride Start Failed',
                    detail: 'Failed to start the ride. Please try again.',
                  });
                },
              });
          } else {
            this.status = this.apiStatus.initial;
            this.messageService.add({
              severity: 'error',
              summary: 'Code Verification Failed',
              detail: 'Please check your code and try again.',
            });
          }
          console.log('Code Response:', response, this.status);
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error validating code:', error);
          this.status = this.apiStatus.initial;
          this.messageService.add({
            severity: 'error',
            summary: 'Validation Error',
            detail: 'An error occurred during code validation.',
          });
          this.cdr.detectChanges();
        },
      });
  }

  paymentCompleted() {
    this.paymentService.paymentDone(this.rideDetails.rideId || '').subscribe({
      next: (response) => {
        if (response.status === 'success') {
          this.rideDetails.status = 'COMPLETED';
          this.isRideOngoing = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Payment Successful',
            detail: 'Payment and ride status updated successfully!',
          });
          setTimeout(() => {
            this.router.navigate(['/driver']);
          }, 1500);
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Payment Failed',
            detail: response.message,
          });
        }
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Server Error',
          detail: 'An error occurred while processing the payment.',
        });
      },
      complete: () => {
        this.cdr.detectChanges();
      },
    });
  }

  endRide() {
    this.rideService.endRide(this.rideDetails.rideId || '').subscribe({
      next: (response: ResponseStatus) => {
        if (response.status === 'success') {
          this.rideDetails.status = 'COMPLETED';
          this.isRideOngoing = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Ride Ended',
            detail: 'Your ride has been successfully ended.',
          });
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error Ending Ride',
            detail: response.message,
          });
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error ending ride:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error Ending Ride',
          detail: 'An error occurred while trying to end the ride.',
        });
        this.cdr.detectChanges();
      },
    });
  }

  cancelRide() {
    this.visibility = true;
    this.cdr.detectChanges();
  }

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
      .cancelRideById(this.rideDetails.rideId || '', this.selectedReason)
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Booking Cancelled',
            detail: 'Your booking has been cancelled.',
          });
          this.visibility = false;
          this.cdr.detectChanges();
          setTimeout(() => {
            this.messageService.clear();
            this.router.navigate(['/user']);
          }, 2000);
        },
        error: (error) => {
          console.error('Error cancelling ride:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Cancellation Failed',
            detail: 'There was an error cancelling your booking.',
          });
        },
      });
  }
}
