import {
  Component,
  HostListener,
  ChangeDetectorRef,
  ViewEncapsulation,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { Driver } from '../../../models/driver';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DriverService } from '../../../services/driver-service';
import { RideService } from '../../../services/ride-service';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { HistoryCard } from '../../history/history-card/history-card';
import { SideBar } from '../../../components/side-bar/side-bar';
import { DriverMap } from '../driver-map/driver-map';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-driver-portal',
  imports: [
    CommonModule,
    AvatarModule,
    ButtonModule,
    SideBar,
    HistoryCard,
    DriverMap,
  ],
  templateUrl: './driver-portal.html',
  styleUrl: './driver-portal.scss',
  encapsulation: ViewEncapsulation.ShadowDom,
})
export class DriverPortal implements OnInit, OnDestroy {
  driverRating = 3.2;
  getStars(rating: number): string {
    const rounded = Math.round(rating);
    return '⭐'.repeat(rounded);
  }

  getSuccessRate(): number {
    return this.driverStats.completionRate || 0;
  }
  isSidebarOpen = false;
  driverData: Driver = {
    fullName: '',
    phone: '',
    email: '',
    vehicleNumber: '',
    vehicleName: '',
    licenceNumber: '',
    carSeater: 'string',
    gender: 'string',
    rating: 0,
    isAvailable: false,
    role: 'string',
  };
  isOnline = false;
  showRideRequestModalFlag = false;
  currentRideRequest: any = null;
  private requestCheckInterval: Subscription | null = null;

  // Driver location properties
  driverLocation: { lat: number; lng: number } | null = null;
  isLocationEnabled = false;
  locationUpdateInterval: Subscription | null = null;

  driverStats = {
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
  };

  private readonly lgBreakpoint = 1024;
  private rideRequestSubscription?: Subscription;

  driverProfilePic = '../../../assests/Joe_Root.jpg';
  driverName = 'Joe Root';
  carModel = 'XUV 700';
  licenseNumber = 'TN01AB123788976994';
  carImages = [
    '../../../assests/2023-Mahindra-XUV700-.webp',
    '../../../assests/car2.webp',
    '../../../assests/car3.webp',
  ];
  socialLinks = [
    {
      platform: 'Facebook',
      url: 'https://facebook.com/arun.kumar',
      icon: 'fab fa-facebook',
    },
    {
      platform: 'Twitter',
      url: 'https://twitter.com/arunkumar',
      icon: 'fab fa-twitter',
    },
    {
      platform: 'Instagram',
      url: 'https://instagram.com/arun_driver',
      icon: 'fab fa-instagram',
    },
  ];

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private driverService: DriverService,
    private rideService: RideService
  ) {}
  ngOnInit(): void {
    // Since we are in the browser, we can access 'window' directly
    this.isSidebarOpen = window.innerWidth >= this.lgBreakpoint;
    this.loadDriverData();
    this.loadDriverStats();
    this.startListeningForRideRequests();
    this.initializeDriverLocation();
  }
  ngOnDestroy(): void {
    if (this.rideRequestSubscription) {
      this.rideRequestSubscription.unsubscribe();
    }
    if (this.requestCheckInterval) {
      this.requestCheckInterval.unsubscribe();
    }
    if (this.locationUpdateInterval) {
      this.locationUpdateInterval.unsubscribe();
    }
  }

  loadDriverData(): void {
    const driverId = this.driverService.getDriverId();

    if (driverId) {
      // Load fresh data from server to get latest availability status
      this.driverService.getDriverById(driverId).subscribe({
        next: (dri) => {
          this.driverData = dri;
          this.isOnline = dri.isAvailable; // Sync isOnline with fresh server data
          console.log(
            'Loaded fresh driver data. Availability:',
            dri.isAvailable
          );

          // Refresh stats with correct driver rating
          this.loadDriverStats();

          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading fresh driver data:', error);
          // Fallback to cached data if server fetch fails
          this.driverService.getDriver().subscribe((dri) => {
            this.driverData = dri;
            this.isOnline = dri.isAvailable;
            this.cdr.detectChanges();
          });
        },
      });
    } else {
      // No driverId available, use cached data
      this.driverService.getDriver().subscribe((dri) => {
        this.driverData = dri;
        this.isOnline = dri.isAvailable;
        this.cdr.detectChanges();
      });
    }
  }

  loadDriverStats(): void {
    const driverId = this.driverService.getDriverId();
    if (driverId) {
      this.rideService.getDriverStats(driverId).subscribe({
        next: (stats) => {
          this.driverStats = stats;
          // Use driver's actual rating instead of calculated one
          this.driverStats.avgRating = this.driverData.rating || 4.5;
          console.log('Loaded driver stats:', this.driverStats);
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading driver stats:', error);
        },
      });
    }
  }

  startListeningForRideRequests(): void {
    // Check for new ride requests every 10 seconds
    this.requestCheckInterval = interval(10000).subscribe(() => {
      if (this.driverData.isAvailable && !this.showRideRequestModalFlag) {
        this.checkForNewRequests();
      }
    });
  }
  checkForNewRequests(): void {
    this.rideRequestSubscription = this.rideService
      .getAcceptedRides(this.driverService.getDriverId())
      .subscribe({
        next: (requests) => {
          if (requests && requests.length > 0) {
            // Get the first available request
            this.currentRideRequest = requests[0];
            this.showRideRequestModal();
          }
        },
        error: (error) => {
          console.error('Error checking for ride requests:', error);
        },
      });
  }

  // Driver location methods
  initializeDriverLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.driverLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          this.isLocationEnabled = true;
          this.startLocationTracking();
          console.log('Driver location initialized:', this.driverLocation);
        },
        (error) => {
          console.error('Error getting driver location:', error);
          this.isLocationEnabled = false;
          // Default to Chennai center if location not available
          this.driverLocation = { lat: 13.0827, lng: 80.2707 };
        }
      );
    } else {
      console.error('Geolocation is not supported by this browser');
      this.isLocationEnabled = false;
      this.driverLocation = { lat: 13.0827, lng: 80.2707 };
    }
  }

  startLocationTracking(): void {
    // Update location every 30 seconds when driver is online
    this.locationUpdateInterval = interval(30000).subscribe(() => {
      if (this.isOnline && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            this.driverLocation = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };
            // Here you could send location to backend for ride matching
            console.log('Driver location updated:', this.driverLocation);
          },
          (error) => {
            console.error('Error updating driver location:', error);
          }
        );
      }
    });
  }

  toggleLocationSharing(): void {
    this.isLocationEnabled = !this.isLocationEnabled;
    if (this.isLocationEnabled) {
      this.initializeDriverLocation();
    } else {
      if (this.locationUpdateInterval) {
        this.locationUpdateInterval.unsubscribe();
      }
    }
  }

  onSidebarToggle(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
    this.toggleBodyOverflow();
  }

  toggleAvailability(): void {
    const newStatus = !this.driverData.isAvailable;
    const driverId = this.driverData.driverId || '';

    console.log(
      'Toggling availability from',
      this.driverData.isAvailable,
      'to',
      newStatus
    );

    this.driverService.setAvailability(driverId).subscribe({
      next: (response) => {
        console.log(response.message);
        this.driverData.isAvailable = !this.driverData.isAvailable;
        this.isOnline = this.driverData.isAvailable;
        this.cdr.detectChanges();

        // Refresh driver data from server to confirm the update was saved
        this.driverService.getDriverById(driverId).subscribe({
          next: (freshDriver) => {
            console.log('Confirmed server state:', freshDriver.isAvailable);
            this.driverData = freshDriver;
            this.isOnline = freshDriver.isAvailable;
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Error fetching fresh data after toggle:', error);
          },
        });
      },
      error: (error) => {
        console.error('Error toggling availability:', error);
        // Revert local state if update failed
        this.isOnline = this.driverData.isAvailable;
        this.cdr.detectChanges();
      },
    });
  }

  showRideRequestModal(): void {
    this.showRideRequestModalFlag = true;
    this.toggleBodyOverflow();
  }

  hideRideRequestModal(): void {
    this.showRideRequestModalFlag = false;
    this.currentRideRequest = null;
    this.toggleBodyOverflow();
  }

  acceptRide(): void {
    if (this.currentRideRequest) {
      const driverId = this.driverService.getDriverId();

      if (driverId && this.currentRideRequest.rideId) {
        // Store rideId FIRST before any operations
        const rideId = this.currentRideRequest.rideId;

        this.rideService
          .acceptRideRequest(this.currentRideRequest.rideId)
          .subscribe({
            next: (response) => {
              console.log(
                'Ride Accepted from driver portal!',
                response.message
              );
              this.rideService.setRide(this.currentRideRequest);

              // Clear the current request so it doesn't show again
              this.currentRideRequest = null;
              this.hideRideRequestModal();

              // Navigate to ride confirmation with query params
              console.log('Navigating with rideId:', rideId);
              this.router.navigate(['/driver/ride-confirmation'], {
                queryParams: { rideId: rideId },
              });
            },
            error: (error) => {
              console.error('Error accepting ride:', error);
              this.hideRideRequestModal();
            },
          });
      }
    }
  }

  declineRide(): void {
    if (this.currentRideRequest && this.currentRideRequest.rideId) {
      this.rideService
        .declineRideRequest(this.currentRideRequest.rideId)
        .subscribe({
          next: (response) => {
            console.log('Ride Declined.', response.message);
            this.hideRideRequestModal();
          },
          error: (error) => {
            console.error('Error declining ride:', error);
            this.hideRideRequestModal();
          },
        });
    }
  }

  // Quick action methods
  goToRideRequests(): void {
    this.router.navigate(['/driver/ride-requests']);
  }

  goToEarnings(): void {
    this.router.navigate(['/driver/earnings']);
  }

  goToProfile(): void {
    this.router.navigate(['/driver/profile']);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.isSidebarOpen = window.innerWidth >= this.lgBreakpoint;
    this.toggleBodyOverflow();
  }

  private toggleBodyOverflow(): void {
    if (this.isSidebarOpen || this.showRideRequestModalFlag) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }
}
