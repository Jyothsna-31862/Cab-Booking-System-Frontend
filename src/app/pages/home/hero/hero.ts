import {
  AfterViewInit,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  trigger,
  state,
  style,
  animate,
  transition,
  query,
  stagger,
} from '@angular/animations';

@Component({
  selector: 'app-hero',
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  imports: [RouterLink, RouterLinkActive, CommonModule],
  animations: [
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

    trigger('pulse', [
      state('normal', style({ transform: 'scale(1)' })),
      state('pulsed', style({ transform: 'scale(1.05)' })),
      transition('normal <=> pulsed', animate('300ms ease-in-out')),
    ]),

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
  ],
})
export class Hero implements OnInit, OnDestroy, AfterViewInit {
  heroVisible = false;
  buttonState = 'normal';
  private handleParallax?: () => void;

  isScrolled = false;
  private scrollListener?: () => void;

  isSidebarOpen = false;
  isMenuOpen: boolean = false;

  navItems = {
    guest: [
      {
        label: 'Register as User',
        icon: 'bi-person-plus',
        path: '/auth/register-user',
      },
      {
        label: 'Register as Driver',
        icon: 'bi-truck-front',
        path: '/auth/register-driver',
        hoverClass: 'text-success',
      },
      {
        label: 'Login',
        icon: 'bi-box-arrow-in-right',
        path: '/auth/login',
        hoverClass: 'text-warning',
      },
    ],
  };

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router
  ) {}

  ngOnInit(): void {
    setTimeout(() => (this.heroVisible = true), 100);
    if (isPlatformBrowser(this.platformId)) {
      this.addScrollListener();
    }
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

  book() {
    this.router.navigate(['/auth/login']);
  }

  ngOnDestroy(): void {
    if (this.handleParallax) {
      window.removeEventListener('scroll', this.handleParallax);
    }
    if (isPlatformBrowser(this.platformId) && this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
    }
  }

  onButtonHover(state: string): void {
    this.buttonState = state;
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  private addScrollListener() {
    this.scrollListener = () => {
      this.isScrolled = window.scrollY > 300;
    };

    window.addEventListener('scroll', this.scrollListener, { passive: true });
  }
}
