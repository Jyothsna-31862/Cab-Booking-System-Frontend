import {
  Component,
  HostListener,
  ChangeDetectorRef,
  ViewEncapsulation,
} from '@angular/core';
import { Driver } from '../../../models/driver';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DriverService } from '../../../services/driver-service';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { HistoryCard } from '../../history/history-card/history-card';
import { SideBar } from '../../../components/side-bar/side-bar';
import { NgZone } from '@angular/core';

@Component({
  selector: 'app-driver-portal',
  imports: [CommonModule, AvatarModule, ButtonModule, SideBar, HistoryCard],
  templateUrl: './driver-portal.html',
  styleUrl: './driver-portal.scss',
  encapsulation: ViewEncapsulation.ShadowDom,
})
export class DriverPortal {
  driverRating = 3.2;
  getStars(rating: number): string {
    const rounded = Math.round(rating);
    return '⭐'.repeat(rounded);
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
  isOnline = true;
  showRideRequestModalFlag = false;

  // You can still define a constant for the breakpoint
  private readonly lgBreakpoint = 1024;

  // Hardcoded data (you'd still need these or get them from a service)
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
    private zone: NgZone
  ) {}

  ngOnInit(): void {
    // Since we are in the browser, we can access 'window' directly
    this.isSidebarOpen = window.innerWidth >= this.lgBreakpoint;
    this.loadDriverData();
  }

  loadDriverData(): void {
    this.driverService.getDriver().subscribe((dri) => {
      this.driverData = dri;
      this.cdr.detectChanges();
    });
  }

  onSidebarToggle(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
    this.toggleBodyOverflow();
  }

  toggleAvailability(): void {
    const newStatus = !this.driverData.isAvailable;

    this.driverService
      .setAvailability(newStatus, this.driverData.driverId || '')
      .subscribe((response) => {
        console.log(response.message);

        this.zone.run(() => {
          this.driverData.isAvailable = newStatus;
          this.isOnline = newStatus;
          this.cdr.detectChanges(); // optional, but helps
        });
      });
  }

  showRideRequestModal(): void {
    this.showRideRequestModalFlag = true;
    this.toggleBodyOverflow();
  }

  hideRideRequestModal(): void {
    this.showRideRequestModalFlag = false;
    this.toggleBodyOverflow();
  }

  acceptRide(): void {
    console.log('Ride Accepted!');
    this.hideRideRequestModal();
  }

  declineRide(): void {
    console.log('Ride Declined.');
    this.hideRideRequestModal();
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
