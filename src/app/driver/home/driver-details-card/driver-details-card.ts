import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { RouterOutlet } from '@angular/router';
import { CardModule } from 'primeng/card';
import { AvatarModule } from 'primeng/avatar';
import { ToolbarModule } from 'primeng/toolbar';
import { SkeletonModule } from 'primeng/skeleton';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-driver-details-card',
  imports: [
    CommonModule,
    ButtonModule,
    CardModule,
    AvatarModule,
    ToolbarModule,
    SkeletonModule,
    ToggleSwitchModule,
    FormsModule,
  ],
  templateUrl: './driver-details-card.html',
  styleUrl: './driver-details-card.scss',
})
export class DriverDetailsCard {
  clicked = signal(false);

  version = '20.1.1';

  driverAvailable = true;

  toggleDriverStatus() {
    this.driverAvailable = !this.driverAvailable;
  }
}
