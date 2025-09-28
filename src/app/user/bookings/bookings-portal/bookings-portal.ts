import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { Router, NavigationEnd } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { InplaceModule } from 'primeng/inplace';
import { Ride } from '../../../models/ride';
import { filter, take } from 'rxjs/operators';
import { RideService } from '../../../services/ride-service';
import { ButtonModule } from 'primeng/button';
import { BookingHistoryCard } from '../booking-history-card/booking-history-card';
import { Skeleton } from 'primeng/skeleton';

@Component({
  selector: 'app-bookings-portal',
  imports: [
    Skeleton,
    CommonModule,
    FormsModule,
    CardModule,
    InplaceModule,
    ButtonModule,
    BookingHistoryCard,
  ],
  templateUrl: './bookings-portal.html',
  styleUrl: './bookings-portal.scss',
})
export class BookingsPortal {
  rideHistory: Ride[] = [];
  selectedRideIndex: number | null = null;
  index: number = 0;
  visible: boolean = false;
  rideState: 'loading' | 'empty' | 'ready' = 'loading';

  loadrides(): void {
    this.rideState = 'loading';
    this.rideService.getRides()
    .pipe(take(1))
    .subscribe({
      next: (data: Ride[]) => {
        this.rideHistory = data;
        this.rideState = data.length === 0 ? 'empty' : 'ready';
        this.cdr.detectChanges();
      },
      error: () => {
        console.error('Ride history failed to load:', this.rideHistory);
        this.rideState = 'empty';
      },
    });
  }

  constructor(
    private rideService: RideService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.loadrides());
  }

  ngOnInit(): void {
    this.loadrides();
  }

  toggleRide(i: number): void {
    this.selectedRideIndex = i;
    this.index = i;
    this.visible = true;
  }
}
