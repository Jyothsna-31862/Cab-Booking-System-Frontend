import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import {
  trigger,
  state,
  style,
  animate,
  transition,
  keyframes,
  query,
  stagger,
} from '@angular/animations';

@Component({
  selector: 'app-hero',
  imports: [RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  animations: [
    // Fade in from bottom animation for the hero content
    trigger('fadeInUp', [
      state(
        'hidden',
        style({
          opacity: 0,
          transform: 'translateY(50px)',
        })
      ),
      state(
        'visible',
        style({
          opacity: 1,
          transform: 'translateY(0)',
        })
      ),
      transition('hidden => visible', animate('800ms ease-out')),
    ]),

    // Pulse animation for the button
    trigger('pulse', [
      state('normal', style({ transform: 'scale(1)' })),
      state('pulsed', style({ transform: 'scale(1.05)' })),
      transition('normal <=> pulsed', animate('300ms ease-in-out')),
    ]),

    // Staggered fade-in for floating shapes
    trigger('staggerShapes', [
      transition(':enter', [
        query(
          '.shape',
          [
            style({ opacity: 0, transform: 'translateY(30px)' }),
            stagger(200, [
              animate(
                '600ms ease-out',
                style({ opacity: 1, transform: 'translateY(0)' })
              ),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),

    // Floating animation for shapes
    // trigger('floating', [
    //   state('*', style({ transform: 'translateY(0px)' })),
    //   transition('* => *', [
    //     animate(
    //       '3s ease-in-out infinite',
    //       keyframes([
    //         style({ transform: 'translateY(0px)', offset: 0 }),
    //         style({ transform: 'translateY(-10px)', offset: 0.5 }),
    //         style({ transform: 'translateY(0px)', offset: 1 }),
    //       ])
    //     ),
    //   ]),
    // ]),
  ],
})
export class Hero implements OnInit, OnDestroy, AfterViewInit {
  heroVisible = false;
  buttonState = 'normal';
  private handleParallax?: () => void;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router
  ) {}

  onClickBookRide() {
    this.router.navigate(['/auth/login']);
  }

  ngOnInit(): void {
    // Trigger hero section animation on load
    setTimeout(() => (this.heroVisible = true), 100);
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.handleParallax = () => {
        const shapes = document.querySelectorAll('.shape');
        const scrollPosition = window.pageYOffset;
        shapes.forEach((shape: Element) => {
          const speed = shape.getAttribute('data-speed');
          if (speed) {
            const y = (scrollPosition * parseFloat(speed)) / 10;
            (shape as HTMLElement).style.transform = `translateY(${y}px)`;
          }
        });
      };
      window.addEventListener('scroll', this.handleParallax);
    }
  }

  ngOnDestroy(): void {
    if (this.handleParallax) {
      window.removeEventListener('scroll', this.handleParallax);
    }
  }
  onButtonHover(state: string): void {
    this.buttonState = state;
  }
}
