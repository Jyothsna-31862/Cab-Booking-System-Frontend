import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { RideService } from '../../../services/ride-service';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ToastModule],
  templateUrl: './booking-form.html',
  styleUrl: './booking-form.scss',
})
export class BookingForm implements OnInit, OnDestroy {
  bookingForm: FormGroup;
  carTypes: any[] = [
    { name: '4 Seater', value: '4' },
    { name: '5 Seater', value: '5' },
    { name: '7 Seater', value: '7' },
  ];
  locations: Location[] = [];

  pickup: [number, number] = [0, 0];
  destination: [number, number] = [0, 0];
  minDate: Date = new Date();
  private immediateBookingSubscription?: Subscription;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private rideService: RideService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.bookingForm = this.fb.group(
      {
        pickupLocation: ['', Validators.required],
        dropLocation: ['', Validators.required],
        bookingDate: ['', Validators.required],
        bookingTime: ['', Validators.required],
        immediateBooking: [false],
        carSeater: ['', Validators.required],
      },
      {
        validators: [this.pickupDropValidator, futureDateTimeValidator],
      }
    );
  }
  ngOnInit(): void {
    this.bookingForm
      .get('immediateBooking')
      ?.valueChanges.subscribe((isImmediate) => {
        const dateCtrl = this.bookingForm.get('bookingDate');
        const timeCtrl = this.bookingForm.get('bookingTime');

        if (isImmediate) {
          const now = new Date();

          dateCtrl?.setValue(now.toISOString().split('T')[0]);
          const hours = now.getHours().toString().padStart(2, '0');
          const mins = now.getMinutes().toString().padStart(2, '0');
          timeCtrl?.setValue(`${hours}:${mins}`);
          dateCtrl?.disable();
          timeCtrl?.disable();
        } else {
          dateCtrl?.enable();
          timeCtrl?.enable();
          dateCtrl?.reset();
          timeCtrl?.reset();
        }
      });

    this.rideService.getLocations()?.subscribe((locs) => {
      if (locs) {
        this.locations = locs;
        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy(): void {
    this.immediateBookingSubscription?.unsubscribe();
  }

  pickupDropValidator(control: AbstractControl): ValidationErrors | null {
    const pickup = control.get('pickupLocation')?.value;
    const drop = control.get('dropLocation')?.value;
    return pickup && drop && pickup === drop ? { sameLocation: true } : null;
  }

  changePickupArea(event: any, controlName: string): void {
    const selectedArea = event.target.value;
    const selectedLocation = this.locations.find(
      (loc) => loc.area === selectedArea
    );
    const locationControl = this.bookingForm.get(controlName);

    if (selectedLocation) {
      this.pickup = [selectedLocation.longitude, selectedLocation.latitude];
    }

    if (locationControl) {
      locationControl.setValue(selectedArea);
    }
  }

  changeDropArea(event: any, controlName: string): void {
    const selectedArea = event.target.value;
    const selectedLocation = this.locations.find(
      (loc) => loc.area === selectedArea
    );
    const locationControl = this.bookingForm.get(controlName);

    if (selectedLocation) {
      this.destination = [
        selectedLocation.longitude,
        selectedLocation.latitude,
      ];
    }

    if (locationControl) {
      locationControl.setValue(selectedArea);
    }
  }

  private markAllAsTouched(group: FormGroup): void {
    Object.values(group.controls).forEach((control) => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markAllAsTouched(control);
      }
    });
  }
  onSubmit(): void {
    const bookingDateControl = this.bookingForm.get('bookingDate');
    const bookingTimeControl = this.bookingForm.get('bookingTime');
    const wasDateDisabled = bookingDateControl?.disabled;
    const wasTimeDisabled = bookingTimeControl?.disabled;

    if (wasDateDisabled) bookingDateControl?.enable();
    if (wasTimeDisabled) bookingTimeControl?.enable();

    // Check coordinates before form validation
    if (this.pickup[0] === 0 || this.destination[0] === 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Invalid Coordinates',
        detail: 'Please select valid pickup and drop locations.',
      });

      // Restore disabled state if needed
      if (wasDateDisabled) bookingDateControl?.disable();
      if (wasTimeDisabled) bookingTimeControl?.disable();
      return;
    }

    if (this.bookingForm.valid) {
      const bookingData = this.bookingForm.value;

      this.rideService.setRideLocations(this.pickup, this.destination);
      this.rideService.setRide({
        pickupLocation: bookingData.pickupLocation,
        dropLocation: bookingData.dropLocation,
        bookingDate: bookingData.bookingDate,
        bookingTime: bookingData.bookingTime,
        carSeater: bookingData.carSeater,
        userId: '',
        status: 'PENDING',
        immediateBooking: bookingData.immediateBooking,
      });

      this.messageService.add({
        severity: 'success',
        summary: 'Ride Booked',
        detail: 'Your ride has been booked successfully.',
      });

      this.router.navigate(['user/ride-confirmation']);
      this.messageService.clear();

      // Reset form and coordinates after successful booking
      this.bookingForm.reset({ immediateBooking: false });
      this.pickup = [0, 0];
      this.destination = [0, 0];
    } else {
      this.markAllAsTouched(this.bookingForm);
      this.messageService.add({
        severity: 'error',
        summary: 'Booking Failed',
        detail: 'Please fill in all required fields correctly.',
      });

      if (wasDateDisabled) bookingDateControl?.disable();
      if (wasTimeDisabled) bookingTimeControl?.disable();
    }
  }
}

function futureDateTimeValidator(
  group: AbstractControl
): ValidationErrors | null {
  const dateControl = group.get('bookingDate');
  const timeControl = group.get('bookingTime');
  const immediateBookingControl = group.get('immediateBooking');

  if (!dateControl || !timeControl) return null;

  const dateValue = dateControl.value;
  const timeValue = timeControl.value;
  const isImmediate = immediateBookingControl?.value;

  if (!dateValue || !timeValue) return null;

  const selectedDateTime = new Date(`${dateValue}T${timeValue}`);
  const now = new Date();

  // For immediate booking, allow the current time
  if (isImmediate) {
    return null;
  }

  // For regular booking, just prevent past times (current time is allowed)
  return selectedDateTime < now ? { pastDateTime: true } : null;
}
