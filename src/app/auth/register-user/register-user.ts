import { Component } from '@angular/core';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { PasswordModule } from 'primeng/password';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import { InputMaskModule } from 'primeng/inputmask';
import { CheckboxModule } from 'primeng/checkbox';
import {
  FormControl,
  FormGroup,
  FormsModule,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { User } from '../../models/user';
import { UserService } from '../../services/user-service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { DialogModule } from 'primeng/dialog';
import { LoadingService } from '../../services/loading-service';

@Component({
  selector: 'app-register-user',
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
    CheckboxModule,
    RouterLink,
    ToastModule,
    DialogModule,
  ],
  templateUrl: './register-user.html',
  styleUrl: './register-user.scss',
})
export class RegisterUser {
  constructor(
    private userService: UserService,
    private messageService: MessageService,
    private router: Router,
    private loadingService: LoadingService
  ) {}

  passwordErrMsg: string = '';

  genderOptions: any[] = [
    { name: 'Male', value: 'male' },
    { name: 'Female', value: 'female' },
    { name: 'Other', value: 'others' },
  ];

  passwordMatchValidator(
    formGroup: FormGroup
  ): { [key: string]: boolean } | null {
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('reEnterPassword')?.value;

    if (!password || !confirmPassword) return null;

    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  showTermsDialog() {
    this.termsDialogVisible = true;
  }

  termsDialogVisible: boolean = false;

  userForm = new FormGroup({
    fullName: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
    ]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(10),
      Validators.pattern(/^\d+$/),
    ]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(9),
      Validators.pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\-])[A-Za-z\d!@#$%^&*()_+{}\[\]:;<>,.?~\\-]{8,}$/
      ),
    ]),
    reEnterPassword: new FormControl('', [Validators.required]),
    gender: new FormControl('male', [Validators.required]),
    termsAndConditions: new FormControl(false, Validators.requiredTrue),
  });

  newUser: User = {
    fullName: '',
    email: '',
    phone: '',
    gender: '',
    password: '',
    role: 'user',
  };

  checkValidations() {
    if (this.userForm.valid) {
      console.log('Form is valid! Submitting data:', this.newUser);
      return true;
    }
    return false;
  }

  onSubmitUserForm() {
    if (!this.checkValidations()) {
      console.log('Validation Failed');
      return;
    }
    this.loadingService.show();
    this.passwordErrMsg = '';
    this.newUser = {
      fullName: this.userForm.get('fullName')!.value as string,
      email: this.userForm.get('email')!.value as string,
      phone: this.userForm.get('phone')!.value as string,
      password: this.userForm.get('password')!.value as string,
      gender: this.userForm.get('gender')!.value as string,
      role: 'user',
    };
    this.userService.registerUser(this.newUser).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          setTimeout(() => {
            this.loadingService.hide();
            this.messageService.add({
              severity: 'success',
              summary: response.message,
              detail: 'You have been registered successfully!',
            });
          }, 1000);

          this.router.navigate(['auth/login']);
        } else {
          setTimeout(() => {
            this.loadingService.hide();
            this.messageService.add({
              severity: 'error',
              summary: response.message,
              detail:
                response.message || 'Registration failed. Please try again.',
            });
          }, 1000);
        }
      },
      error: (err) => {
        console.error('Registration error:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Registration Failed',
          detail: 'Something went wrong. Please try again.',
        });
      },
    });
    this.messageService.clear();
    this.userForm.reset();
  }
}
