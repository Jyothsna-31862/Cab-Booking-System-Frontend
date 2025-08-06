import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, DOCUMENT, CommonModule } from '@angular/common';
import { SideBar } from '../../components/side-bar/side-bar';

@Component({
  selector: 'app-ridereq',
  imports: [CommonModule, SideBar],
  templateUrl: './ridereq.html',
  styleUrl: './ridereq.scss',
})
export class Ridereq implements OnInit {
  rideRequests: any[] = [];
  isSidebarOpen: boolean = false;
  _window: Window | undefined;
  constructor(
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
    this.loadRequests();
  }
  loadRequests(): void {
    this.rideRequests = [
      {
        pickup: 'Airport',
        drop: 'Hotel Grand',
        time: '9:30 AM',
        date: '2025-07-30',
        price: 180,
        status: 'Requested',
        distance: 12.5,
      },
      {
        pickup: 'Mall Street',
        drop: 'Station Plaza',
        time: '11:15 AM',
        date: '2025-07-30',
        price: 95,
        status: 'Requested',
        distance: 7.2,
      },
      // Add more incoming requests
    ];
  }

  acceptRequest(index: number): void {
    const acceptedRide = this.rideRequests[index];
    acceptedRide.status = 'Accepted';
    console.log('Accepted ride:', acceptedRide);
    // Add logic to send confirmation to backend here
  }

  declineRequest(index: number): void {
    const declinedRide = this.rideRequests[index];
    declinedRide.status = 'Declined';
    console.log('Declined ride:', declinedRide);
    // Add logic to notify backend or remove request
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
}
