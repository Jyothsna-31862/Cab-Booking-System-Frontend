import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { UserService } from '../../services/user-service';
import { ActivatedRoute } from '@angular/router';
import { RideService } from '../../services/ride-service';

@Component({
  selector: 'app-rating',
  imports: [CommonModule, FormsModule, ToastModule],
  providers: [MessageService],
  templateUrl: './rating.html',
  styleUrl: './rating.scss',
})
export class Rating {
  rating = 0;
  feedback = '';
  stars = [1, 2, 3, 4, 5];
  rideId: string = '';
  driverId: string = '';

  constructor(
    private userService: UserService,
    private messageService: MessageService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.rideId = params['rideId'];
      this.driverId = params['driverId'];
    });
  }

  setRating(star: number) {
    this.rating = star;
  }

  sendFeedback() {
    if (!this.feedback.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Missing Feedback',
        detail: 'Please share your thoughts before submitting.',
      });
      return;
    }

    const ratingEntry = {
      driverId: this.driverId,
      rideId: this.rideId,
      rating: this.rating,
      feedback: this.feedback,
    };

    this.userService
      .rateDriver(this.driverId, this.rideId, this.rating, this.feedback)
      .subscribe({
        next: () => {
          console.log('Submitter');
          this.messageService.add({
            severity: 'success',
            summary: 'Thank you!',
            detail: 'Your feedback was submitted successfully.',
          });
          this.rating = 0;
          this.feedback = '';
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Submission Failed',
            detail: 'Something went wrong. Try again later.',
          });
        },
      });
  }
}
