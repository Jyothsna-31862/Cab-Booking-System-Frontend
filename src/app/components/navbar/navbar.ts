import { AvatarModule } from 'primeng/avatar';
import { Component, HostListener } from '@angular/core';
import { AuthService } from '../../services/auth-service';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DrawerModule } from 'primeng/drawer';
import { ButtonModule } from 'primeng/button';
import { UserService } from '../../services/user-service';
import { DriverService } from '../../services/driver-service';
import { SideBar } from '../side-bar/side-bar';

@Component({
  selector: 'app-navbar',
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    AvatarModule,
    DrawerModule,
    ButtonModule,
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  isLoggedIn: boolean = false;
  role: string = '';
  isSidebarOpen = false;
  isMenuOpen: boolean = false;
  visible: boolean = false;
  private readonly lgBreakpoint = 1024;

  showRideRequestModalFlag = false;
  userProfile = {
    fullName: 'Amy Elsner',
    avatarUrl:
      'https://primefaces.org/cdn/primeng/images/demo/avatar/amyelsner.png',
  };

  navItems = {
    guest: [
      {
        label: 'Home',
        icon: 'bi-house-door',
        path: '/user',
        hoverClass: 'text-danger',
      },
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
    user: [
      {
        label: 'Home',
        icon: 'bi-house-door',
        path: '/user',
        hoverClass: 'text-danger',
      },
      {
        label: 'Bookings',
        icon: 'bi-calendar-check',
        path: '/user/bookings',
        hoverClass: 'text-warning',
      },
      {
        label: 'About Us',
        icon: 'bi-info-circle',
        path: '/about-us',
        hoverClass: 'text-info',
      },
    ],
    driver: [
      {
        label: 'Home',
        icon: 'bi-house-door',
        path: '/driver',
        hoverClass: 'text-danger',
      },
      {
        label: 'Rides',
        icon: 'bi-clock-history',
        path: '/driver/ride-history',
        hoverClass: 'text-warning',
      },
      {
        label: 'About Us',
        icon: 'bi-info-circle',
        path: '/about-us',
        hoverClass: 'text-info',
      },
    ],
  };

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private driverService: DriverService
  ) {
    this.authService.isLoggedIn$.subscribe(
      (status) => (this.isLoggedIn = status)
    );
    this.authService.userRole$.subscribe((role) => (this.role = role));
  }

  ngOnInit() {
    if (this.role === 'user') {
      this.userService.getUser().subscribe((user) => {
        this.userProfile.fullName = user.fullName;
      });
    } else if (this.role === 'driver') {
      this.driverService.getDriver().subscribe((driver) => {
        this.userProfile.fullName = driver.fullName;
      });
    }
  }

  onSidebarToggle(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
    this.toggleBodyOverflow();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.isSidebarOpen = window.innerWidth >= this.lgBreakpoint;
    this.toggleBodyOverflow();
  }

  showRideRequestModal(): void {
    this.showRideRequestModalFlag = true;
    this.toggleBodyOverflow();
  }

  private toggleBodyOverflow(): void {
    if (this.isSidebarOpen || this.showRideRequestModalFlag) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  logout() {
    this.authService.logout();
  }
  confirmLogout(): void {
    this.logout();
  }
}
