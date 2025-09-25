import { Component, OnDestroy } from '@angular/core';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { PasswordModule } from 'primeng/password';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import {
  FormControl,
  FormGroup,
  FormsModule,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { InputMaskModule } from 'primeng/inputmask';
import { AuthService } from '../../services/auth-service';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { LoadingService } from '../../services/loading-service';

@Component({
  selector: 'app-login',
  imports: [
    InputTextModule,
    FloatLabel,
    IconFieldModule,
    InputIconModule,
    PasswordModule,
    RadioButtonModule,
    FormsModule,
    InputMaskModule,
    ReactiveFormsModule,
    FormsModule,
    SelectModule,
    ButtonModule,
    SelectButtonModule,
    RouterLink,
    CommonModule,
    ToastModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  providers: [MessageService],
})
export class Login implements OnDestroy {
  loading: boolean = true;
  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  });

  constructor(
    private router: Router,
    private authService: AuthService,
    private messageService: MessageService,
    private loadingService: LoadingService
  ) {
    this.authService.setLoginPage(true);
  }

  ngOnDestroy(): void {
    this.authService.setLoginPage(false);
  }

  onSubmitLoginForm() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fill in all required fields correctly.',
      });
      return;
    }

    this.loadingService.show();
    const email = this.loginForm.get('email')!.value as string;
    const password = this.loginForm.get('password')!.value as string;

    this.authService.authLogin(email, password).subscribe({
      next: (response) => {
        console.log('Login response received:', response);
        if (response.status === 'success') {
          setTimeout(() => {
            this.loadingService.hide();
            this.messageService.add({
              severity: response.status,
              summary: response.message,
              detail: 'You have been successfully logged in!',
            });
          }, 1000);
        } else {
          setTimeout(() => {
            this.loadingService.hide();
            this.messageService.add({
              severity: response.status,
              summary: 'Login Failed',
              detail: response.message,
            });
          }, 1000);
        }
      },
      error: (err) => {
        console.error('Login error:', err);
        this.messageService.add({
          severity: err.error?.status || 'error',
          summary: 'Login Failed',
          detail: err.error?.message || 'An unexpected error occurred.',
        });
      },
    });
  }
}
