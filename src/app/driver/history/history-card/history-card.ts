// import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { CardModule } from 'primeng/card';
// import { Router, NavigationEnd } from '@angular/router';
// import { filter } from 'rxjs/operators';
// import { Subscription } from 'rxjs';

// @Component({
//   selector: 'app-history-card',
//   imports: [CommonModule, FormsModule, CardModule],
//   templateUrl: './history-card.html',
//   styleUrls: ['./history-card.scss'],
// })
// export class HistoryCard implements OnInit, OnDestroy {
//   visibleCount = 4;
//   selectedRideIndex: number | null = null;
//   rideHistory: Ride[] = [];
//   clickCount = 0;
//   routerSub!: Subscription;

//   constructor(
//     private rideService: HistoryService,
//     private router: Router,
//     private cdr: ChangeDetectorRef
//   ) {
//     this.router.events
//       .pipe(filter((event) => event instanceof NavigationEnd))
//       .subscribe(() => {
//         this.loadRideData();
//       });
//   }

//   ngOnInit(): void {
//     this.loadRideData(); // Initial load
//   }

//   ngOnDestroy(): void {
//     if (this.routerSub) {
//       this.routerSub.unsubscribe();
//     }
//   }

//   loadRideData(): void {
//     this.rideService.getRides().subscribe({
//       next: (data: Ride[]) => {
//         this.rideHistory = data || [];
//         this.visibleCount = 4;
//         this.clickCount = 0;
//         this.selectedRideIndex = null;
//         this.cdr.detectChanges();
//       },
//     });
//   }

//   get visibleRides(): Ride[] {
//     return this.rideHistory.slice(0, this.visibleCount);
//   }

//   showMor(): void {
//     this.clickCount++;
//     if (this.clickCount === 1) {
//       const remaining = this.rideHistory.length - this.visibleCount;
//       this.visibleCount += remaining >= 10 ? 10 : remaining;
//     } else {
//       this.router.navigate(['/history-page'], {
//         queryParams: { reload: Date.now() }, // ✅ forces route change
//       });
//     }
//   }

//   toggleRide(index: number): void {
//     this.selectedRideIndex = this.selectedRideIndex === index ? null : index;
//   }
// }

import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { Router, NavigationEnd } from '@angular/router';
import { Ride } from '../../../models/ride';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { RideService } from '../../../services/ride-service';

@Component({
  selector: 'app-history-card',

  imports: [CommonModule, FormsModule, CardModule],
  templateUrl: './history-card.html',
  styleUrls: ['./history-card.scss'],
})
export class HistoryCard implements OnInit, OnDestroy {
  visibleCount = 4;
  selectedRideIndex: number | null = null;
  rideHistory: Ride[] = [];
  clickCount = 0;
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
    this.rideService.getRides().subscribe({
      next: (data: Ride[]) => {
        this.rideHistory = data || [];
        this.visibleCount = 4;
        this.clickCount = 0;
        this.selectedRideIndex = null;
        this.cdr.detectChanges();
      },
    });
  }

  get visibleRides(): Ride[] {
    return this.rideHistory.slice(0, this.visibleCount);
  }

  showMor(): void {
    this.clickCount++;
    if (this.clickCount === 1) {
      const remaining = this.rideHistory.length - this.visibleCount;
      this.visibleCount += remaining >= 10 ? 10 : remaining;
    } else {
      this.router.navigate(['/history-page'], {
        queryParams: { reload: Date.now() }, // ✅ forces route change
      });
    }
  }

  toggleRide(index: number): void {
    this.selectedRideIndex = this.selectedRideIndex === index ? null : index;
  }
}
