import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RideService } from '../../../services/ride-service';
import { Ride } from '../../../models/ride';
import { CardModule } from 'primeng/card';
import { Router, RouterModule } from '@angular/router';
import { SideBar } from '../../../components/side-bar/side-bar';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'app-history-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    RouterModule,
    SideBar,
    ButtonModule,
    SkeletonModule,
  ],
  templateUrl: './history-page.html',
  styleUrls: ['./history-page.scss'],
})
export class HistoryPage implements OnInit {
  rideHistory: Ride[] = [];
  selectedRideIndex: number | null = null;
  currentIndex: number = 0;
  isModalVisible: boolean = false;
  isSidebarOpen: boolean = false;
  isLoading: boolean = true;

  constructor(
    private rideService: RideService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Since SSR is removed, window is always available.
    if (window.innerWidth >= 1024) {
      this.isSidebarOpen = true;
    }
    this.loadRides();
  }

  // loadRides(): void {
  //   this.rideService.getRidesForDriver().subscribe({
  //     next: (rides: Ride[]) => {
  //       this.rideHistory = rides;
  //       this.cdr.detectChanges();
  //     },
  //     error: (error) => {
  //       console.error('Failed to load ride history:', error);
  //     },
  //   });
  // }

  loadRides(): void {
    this.isLoading = true;
    this.rideService.getRidesForDriver().subscribe({
      next: (rides: Ride[]) => {
        this.rideHistory = rides;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Failed to load ride history:', error);
        this.isLoading = false;
      },
    });
  }

  onSidebarToggle(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
    console.log(
      'DASHBOARD: onSidebarToggle called. isSidebarOpen is now:',
      this.isSidebarOpen
    );
    // Directly access document, which is always available client-side
    document.body.style.overflow = this.isSidebarOpen ? 'hidden' : '';
  }

  toggleRide(index: number): void {
    this.currentIndex = index;
    this.selectedRideIndex = index;
    this.isModalVisible = true;
  }

  closeModal(): void {
    this.isModalVisible = false;
    this.selectedRideIndex = null;
  }

  previousRide(): void {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.selectedRideIndex = this.currentIndex;
    }
  }

  nextRide(): void {
    if (this.currentIndex < this.rideHistory.length - 1) {
      this.currentIndex++;
      this.selectedRideIndex = this.currentIndex;
    }
  }

  openMap(rideId: string): void {
    setTimeout(() => {
      this.router.navigate(['/driver/ride-confirmation'], {
        queryParams: { rideId },
      });
    }, 500);
  }
}
