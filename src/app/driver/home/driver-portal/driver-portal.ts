import {
  Component,
  HostListener,
  OnInit,
  Inject,
  PLATFORM_ID,
  ChangeDetectorRef,
} from '@angular/core';
import { Driver } from '../../../models/driver';
import { Router } from '@angular/router';
import { isPlatformBrowser, DOCUMENT, CommonModule } from '@angular/common';
import { DriverService } from '../../../services/driver-service';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-driver-portal',
  imports: [CommonModule, AvatarModule, ButtonModule],
  templateUrl: './driver-portal.html',
  styleUrl: './driver-portal.scss',
})
export class DriverPortal {
  isSidebarOpen: boolean = false;
  driverProfilePic = '../../../assests/Joe_Root.jpg';
  driverName = 'Joe Root';
  carModel = 'XUV 700';
  licenseNumber = 'TN01AB123788976994';
  driver!: Driver;
  isOnline = true;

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

  showRideRequestModalFlag: boolean = false;
  _window: Window | undefined;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private driverService: DriverService,
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this._window = window;

      if (this._window.innerWidth >= 1024) {
        this.isSidebarOpen = true;
      }
    }
    this.loadData();
  }

  loadData(): void {
    this.driverService.getDriver().subscribe((driverdata: Driver) => {
      this.driver = driverdata;
      this.cdr.detectChanges();
    });
  }

  onSidebarToggle(): void {
    if (this._window) {
      this.isSidebarOpen = !this.isSidebarOpen;
      console.log(
        'DASHBOARD: onSidebarToggle called. isSidebarOpen is now:',
        this.isSidebarOpen
      );
      this._window.document.body.style.overflow = this.isSidebarOpen
        ? 'hidden'
        : '';
    }
  }

  toggleAvailability(): void {
    this.isOnline = !this.isOnline;
    console.log(
      `Dashboard: Driver is now ${this.isOnline ? 'Online' : 'Offline'}`
    );
  }

  showRideRequestModal(): void {
    if (this._window) {
      this.showRideRequestModalFlag = true;
      this._window.document.body.style.overflow = 'hidden';
      console.log('Ride request modal shown.');
    }
  }

  hideRideRequestModal(): void {
    if (this._window) {
      this.showRideRequestModalFlag = false;
      this._window.document.body.style.overflow = '';
      console.log('Ride request modal hidden.');
    }
  }

  acceptRide(): void {
    console.log('Dashboard: Ride Accepted!');
    this.hideRideRequestModal();
  }

  declineRide(): void {
    console.log('Dashboard: Ride Declined.');
    this.hideRideRequestModal();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    if (this._window) {
      if (this._window.innerWidth >= 1024) {
        // Corresponds to Tailwind's 'lg' breakpoint
        // If resizing to desktop, ensure sidebar is open
        if (!this.isSidebarOpen) {
          this.isSidebarOpen = true;
          this._window.document.body.style.overflow = ''; // Re-enable body scrolling
          console.log('Window resized to desktop, sidebar opened.');
        }
      } else {
        // If resizing to mobile, ensure sidebar is closed if it was open
        if (this.isSidebarOpen) {
          this.isSidebarOpen = false;
          this._window.document.body.style.overflow = ''; // Re-enable body scrolling
          console.log('Window resized to mobile, sidebar closed.');
        }
      }
    }
  }
}
