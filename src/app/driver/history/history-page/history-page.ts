// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { Navbar } from '../navbar/navbar';
// import { HistoryService, Ride } from '../history-service';
// import { CardModule } from 'primeng/card';
// import { Router, RouterModule, NavigationEnd } from '@angular/router';
// import { filter } from 'rxjs/operators';
// import { ChangeDetectorRef } from '@angular/core'; // 👈 Add this

// @Component({
//   selector: 'app-history-page',
//   standalone: true,
//   imports: [CommonModule, FormsModule, Navbar,CardModule, RouterModule],
//   templateUrl: './history-page.html',
//   styleUrls: ['./history-page.scss']
// })
// export class HistoryPage implements OnInit {
//   selectedRideIndex: number | null = null;
//   rideHistory: Ride[] = [];

//   constructor(
//     private rideService: HistoryService,
//     private router: Router,
//     private cdr: ChangeDetectorRef // 👈 Inject ChangeDetectorRef
//   ) {
//     // 👇 Reload data on every route change
//     this.router.events
//       .pipe(filter(event => event instanceof NavigationEnd))
//       .subscribe(() => {
//         this.loadrides();
//       });
//   }

//   ngOnInit(): void {
//     console.log('HistoryPage Loaded');
//     this.loadrides(); // Initial load
//   }

//   loadrides(): void {
//     this.rideService.getRides().subscribe({
//       next: (data: Ride[]) => {
//         this.rideHistory = data;
//         console.log('Ride history loaded:');
//         this.cdr.detectChanges(); // 👈 Force template update
//       },
//       error: err => {
//         console.error('Ride history failed to load:');
//       }
//     });
//   }

//   toggleRide(index: number): void {
//     this.selectedRideIndex = this.selectedRideIndex === index ? null : index;
//   }
// }
