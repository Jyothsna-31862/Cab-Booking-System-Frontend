import { Component } from '@angular/core';
import {
  Router,
  RouterLink,
  RouterOutlet,
  NavigationEnd,
} from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { LoadingView } from '../../shared/loading-view/loading-view';

@Component({
  selector: 'app-auth-portal',
  imports: [
    ButtonModule,
    SelectButtonModule,
    FormsModule,
    CommonModule,
    RouterOutlet,
    RouterLink,
    LoadingView,
  ],
  templateUrl: './auth-portal.html',
  styleUrls: ['./auth-portal.scss'],
})
export class AuthPortal {
  value: string = 'user';
  isLogin: boolean = false;

  stateOptions = [
    { label: 'User', value: 'user', route: '/auth/register-user' },
    { label: 'Driver', value: 'driver', route: '/auth/register-driver' },
  ];

  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit() {
    const currentUrl = this.router.url;

    if (currentUrl.includes('register-user')) {
      this.value = 'user';
      this.isLogin = false;
    } else if (currentUrl.includes('register-driver')) {
      this.value = 'driver';
      this.isLogin = false;
    } else if (
      currentUrl.includes('login') ||
      currentUrl.includes('forgot-password')
    ) {
      this.value = 'user';
      this.isLogin = true;
    } else {
      this.value = 'user';
      this.isLogin = false;
    }

    this.auth.setRole(this.value);
    this.auth.setLoginPage(this.isLogin);

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        const currentUrl = this.router.url;

        if (currentUrl.includes('register-user')) {
          this.value = 'user';
          this.isLogin = false;
        } else if (currentUrl.includes('register-driver')) {
          this.value = 'driver';
          this.isLogin = false;
        } else if (
          currentUrl.includes('login') ||
          currentUrl.includes('forgot-password')
        ) {
          this.value = 'user';
          this.isLogin = true;
        } else {
          this.value = 'user';
          this.isLogin = false;
        }

        this.auth.setRole(this.value);
        this.auth.setLoginPage(this.isLogin);
      });

    this.auth.isLoginPage$.subscribe((val) => {
      this.isLogin = val;
    });
  }

  onSelectionChange(event: any) {
    const selectedOption = this.stateOptions.find(
      (opt) => opt.value === event.value
    );
    if (selectedOption) {
      this.value = selectedOption.value;
      this.auth.setRole(this.value);
      const isLoginRoute =
        this.router.url.includes('login') ||
        this.router.url.includes('forgot-password');
      this.auth.setLoginPage(isLoginRoute);
      this.isLogin = isLoginRoute;
    }
  }

  onChildPageTypeChanged(isLogin: boolean) {
    this.auth.setLoginPage(isLogin);
  }
}
