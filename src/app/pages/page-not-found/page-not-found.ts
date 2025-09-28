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
    trigger('fadeInUp', [
      state('void', style({ opacity: 0, transform: 'translateY(20px)' })),
      transition('void => *', [
        animate(
          '0.6s ease-out',
          style({ opacity: 1, transform: 'translateY(0)' })
        ),
      ]),
    ]),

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
    trigger('buttonHover', [
      state(
        'default',
        style({
          transform: 'scale(1)',
          backgroundColor: '#2596be',
          color: '#f8f9fa',
        })
      ),
      state(
        'hover',
        style({
          transform: 'scale(1.05)',
          backgroundColor: '#1a7fb5',
          color: '#f8f9fa',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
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
