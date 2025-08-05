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

@Component({
  selector: 'app-driver-portal',
  imports: [CommonModule],
  templateUrl: './driver-portal.html',
  styleUrl: './driver-portal.scss',
})
export class DriverPortal {}
