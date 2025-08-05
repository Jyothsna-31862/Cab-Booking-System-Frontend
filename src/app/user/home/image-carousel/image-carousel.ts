import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Carousel } from 'primeng/carousel';

@Component({
  selector: 'app-image-carousel',
  standalone: true,
  imports: [CommonModule, Carousel],
  templateUrl: './image-carousel.html',
  styleUrls: ['./image-carousel.scss'],
})
export class ImageCarousel {
  data = [
    {
      image:
        'https://chennaicabs.in/static/media/Banner1.642c4c97ddf7ac84de2c.png',
    },
    {
      image:
        'https://chennaicabs.in/static/media/Banner3.0d9e6005bfa13c7e2364.png',
    },
    {
      image:
        'https://chennaicabs.in/static/media/Banner1.642c4c97ddf7ac84de2c.png',
    },
    {
      image:
        'https://chennaicabs.in/static/media/Banner3.0d9e6005bfa13c7e2364.png',
    },
  ];

  responsiveOptions = [
    {
      breakpoint: '1400px',
      numVisible: 2,
      numScroll: 1,
    },
    {
      breakpoint: '1199px',
      numVisible: 3,
      numScroll: 1,
    },
    {
      breakpoint: '767px',
      numVisible: 2,
      numScroll: 1,
    },
    {
      breakpoint: '575px',
      numVisible: 1,
      numScroll: 1,
    },
  ];
}
