import {
  Component,
  ViewEncapsulation,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { Ride } from '../../../models/ride';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { RideService } from '../../../services/ride-service';

@Component({
  selector: 'app-history-card',
  imports: [CommonModule, FormsModule],
  templateUrl: './history-card.html',
  styleUrls: ['./history-card.scss'],
  encapsulation: ViewEncapsulation.ShadowDom,
})
export class HistoryCard implements OnInit, OnDestroy {
  visibleCount = 4;
  selectedRideIndex: number | null = null;
  rideHistory: Ride[] = [];
  routerSub!: Subscription;

  constructor(
    private rideService: RideService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.loadRideData();
      });
  }

  ngOnInit(): void {
    this.loadRideData(); // Initial load
  }

  ngOnDestroy(): void {
    if (this.routerSub) {
      this.routerSub.unsubscribe();
    }
  }

  loadRideData(): void {
    this.rideService.getRidesForDriver().subscribe({
      next: (data: Ride[]) => {
        this.rideHistory = data || [];
        this.visibleCount = 4;
        this.selectedRideIndex = null;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading ride history:', error);
        this.rideHistory = [];
        this.cdr.detectChanges();
      }
    });
  }

  get visibleRides(): Ride[] {
    return this.rideHistory.slice(0, this.visibleCount);
  }

  showMor(): void {
    // Direct redirect to history page
    this.router.navigate(['/driver/ride-history'], {
      queryParams: { reload: Date.now() }, // ✅ forces route change
    });
  }

  toggleRide(index: number): void {
    this.selectedRideIndex = this.selectedRideIndex === index ? null : index;
  }

  closeModal(): void {
    this.selectedRideIndex = null;
  }

  openMap(rideId: string): void {
    setTimeout(() => {
      this.router.navigate(['/driver/ride-confirmation'], {
        queryParams: { rideId },
      });
    }, 500);
  }
}
