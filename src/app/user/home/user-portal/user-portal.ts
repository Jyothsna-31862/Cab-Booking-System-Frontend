import { Component } from '@angular/core';
import { BookingForm } from '../booking-form/booking-form';
import { ImageCarousel } from '../image-carousel/image-carousel';
import { Features } from '../../../pages/home/features/features';
import { HowItWorks } from '../../../pages/home/how-it-works/how-it-works';

@Component({
  selector: 'app-user-portal',
  imports: [BookingForm, ImageCarousel, Features, HowItWorks],
  templateUrl: './user-portal.html',
  styleUrl: './user-portal.scss',
})
export class UserPortal {}
