import { Component } from '@angular/core';
import {
  trigger,
  state,
  style,
  animate,
  transition,
  keyframes,
} from '@angular/animations';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-page-not-found',
  imports: [RouterLink],
  animations: [
    // Fade in and slide up for general text elements
    trigger('fadeInUp', [
      state('void', style({ opacity: 0, transform: 'translateY(20px)' })),
      transition('void => *', [
        animate(
          '0.6s ease-out',
          style({ opacity: 1, transform: 'translateY(0)' })
        ),
      ]),
    ]),
    // Glitch-like effect for the 404 numbers
    trigger('numberGlitch', [
      state('void', style({ opacity: 0, transform: 'scale(0.8)' })),
      transition('void => *', [
        animate(
          '1s ease-out',
          keyframes([
            style({
              opacity: 0,
              transform: 'scale(0.8) translateX(-10px)',
              offset: 0,
            }),
            style({
              opacity: 0.8,
              transform: 'scale(1.05) translateX(5px)',
              offset: 0.5,
            }),
            style({
              opacity: 1,
              transform: 'scale(1) translateX(0px)',
              offset: 1,
            }),
          ])
        ),
      ]),
    ]),
    // Button hover animation
    trigger('buttonHover', [
      state(
        'default',
        style({
          transform: 'scale(1)',
          backgroundColor: '#2596be', // Primary button color
          color: '#f8f9fa', // Light text on button
        })
      ),
      state(
        'hover',
        style({
          transform: 'scale(1.05)',
          backgroundColor: '#1a7fb5', // A slightly darker shade of #2596be for hover
          color: '#f8f9fa',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)', // Keep a subtle shadow
        })
      ),
      transition('default <=> hover', [animate('0.5s ease-in-out')]),
    ]),
  ],
  templateUrl: './page-not-found.html',
  styleUrl: './page-not-found.scss',
})
export class PageNotFound {
  buttonState = 'default';

  onMouseEnter() {
    this.buttonState = 'hover';
  }

  onMouseLeave() {
    this.buttonState = 'default';
  }
}
