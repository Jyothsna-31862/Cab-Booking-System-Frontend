import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Ride } from '../../../models/ride';
import { TimelineModule } from 'primeng/timeline';
import { ButtonModule } from 'primeng/button';
import { DriverService } from '../../../services/driver-service';

@Component({
  selector: 'app-booking-history-card',
  imports: [CommonModule, TimelineModule, ButtonModule],
  templateUrl: './booking-history-card.html',
  styleUrl: './booking-history-card.scss',
})
export class BookingHistoryCard {
  @Input({ required: true })
  ride: Ride = {
    rideId: '',
    driverId: '',
    pickupLocation: '',
    dropLocation: '',
    fare: 0,
    distance: 0,
    userId: '',
    carSeater: '',
    status: '',
    bookingDate: '',
    bookingTime: '',
    immediateBooking: false,
  };
  driverName: string = '';
  vehicleName: string = '';
  vehicleNumber: string = '';

  events: any[] = [];
  constructor(private router: Router, private driverService: DriverService) {}

  ngOnInit() {
    this.events = [
      {
        status: this.ride.pickupLocation,
        tag: 'Pickup Location',
        icon: 'pi pi-map-marker',
        color: '#9C27B0',
      },
      {
        status: this.ride.dropLocation,
        tag: 'Drop Location',
        icon: 'pi pi-map-marker',
        color: '#673AB7',
      },
    ];
  }
  openRating(rideId: string, driverId: string, event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/user/rating'], {
      queryParams: { rideId, driverId },
    });
  }

  openMap(rideId: string): void {
    setTimeout(() => {
      this.router.navigate(['/user/ride-confirmation'], {
        queryParams: { rideId },
      });
    }, 500);
  }
}
