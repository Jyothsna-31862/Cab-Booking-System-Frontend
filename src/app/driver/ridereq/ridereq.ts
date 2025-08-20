import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SideBar } from '../../components/side-bar/side-bar';
import { RideService } from '../../services/ride-service';
import { DriverService } from '../../services/driver-service';
import { Ride } from '../../models/ride';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ridereq',
  imports: [CommonModule, SideBar],
  templateUrl: './ridereq.html',
  styleUrl: './ridereq.scss',
})
export class Ridereq implements OnInit, OnDestroy {
  rideRequests: Ride[] = [];
  isSidebarOpen: boolean = false;
  private subscriptions = new Subscription();
  private readonly lgBreakpoint = 1024;

  constructor(
    private rideService: RideService,
    private driverService: DriverService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Simple window access like other driver components
    this.isSidebarOpen = window.innerWidth >= this.lgBreakpoint;
    this.loadRequests();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadRequests(): void {
    const driverId = this.driverService.getDriverId();
    
    if (!driverId) {
      console.error('Driver ID not found');
      this.rideRequests = [];
      return;
    }

    const loadSub = this.rideService.getAcceptedRides(driverId).subscribe({
      next: (requests: Ride[]) => {
        this.rideRequests = requests;
        console.log('Loaded accepted rides:', this.rideRequests.length);
      },
      error: (error) => {
        console.error('Error loading accepted rides:', error);
        this.rideRequests = [];
      }
    });
    this.subscriptions.add(loadSub);
  }

  continueRide(index: number): void {
    const ride = this.rideRequests[index];
    
    if (!ride.rideId) {
      console.error('Ride ID not found');
      return;
    }

    // Set the ride in the service for the confirmation flow
    this.rideService.setRide(ride);
    
    // Navigate to the drive confirmation page (map + OTP)
    setTimeout(() => {
      this.router.navigate(['/driver/ride-confirmation'], {
        queryParams: { rideId: ride.rideId },
      });
    }, 500);
  }

  cancelRide(index: number): void {
    const ride = this.rideRequests[index];
    
    if (!ride.rideId) {
      console.error('Ride ID not found');
      return;
    }
    
    const cancelSub = this.rideService.declineRideRequest(ride.rideId).subscribe({
      next: (response) => {
        console.log('Ride cancelled:', response.message);
        // Remove the cancelled request from the list
        this.rideRequests.splice(index, 1);
      },
      error: (error) => {
        console.error('Error cancelling ride:', error);
      }
    });
    this.subscriptions.add(cancelSub);
  }

  onSidebarToggle(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
    console.log('DASHBOARD: onSidebarToggle called. isSidebarOpen is now:', this.isSidebarOpen);
    // Direct document access like other driver components
    document.body.style.overflow = this.isSidebarOpen ? 'hidden' : '';
  }
}
