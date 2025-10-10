import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DialogModule } from 'primeng/dialog'; // Correct module for <p-dialog>

import { Observable } from 'rxjs';
import { LoadingService } from '../../services/loading-service';

@Component({
  selector: 'app-loading-view',
  standalone: true, // It's best practice to make this a standalone component
  imports: [
    CommonModule,
    DialogModule, // Import the module, not the class
  ],
  templateUrl: './loading-view.html',
  styleUrl: './loading-view.scss',
})
export class LoadingView {
  isBrowser: boolean;
  isLoading$: Observable<boolean>;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private loadingService: LoadingService // Inject the service
  ) {
    // Check if running in a browser
    this.isBrowser = isPlatformBrowser(this.platformId);

    // Subscribe to the service's observable
    this.isLoading$ = this.loadingService.loading$;
  }
}
