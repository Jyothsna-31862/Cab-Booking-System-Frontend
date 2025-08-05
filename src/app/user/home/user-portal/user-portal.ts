import { Component } from '@angular/core';
import { BookingForm } from '../booking-form/booking-form';
import { ImageCarousel } from '../image-carousel/image-carousel';

@Component({
  selector: 'app-user-portal',
  imports: [BookingForm, ImageCarousel],
  templateUrl: './user-portal.html',
  styleUrl: './user-portal.scss',
})
export class UserPortal {}
