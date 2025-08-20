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
import {
  FormControl,
  FormGroup,
  FormsModule,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';

import { InputMaskModule } from 'primeng/inputmask';
import { Router, RouterLink } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { Driver } from '../../models/driver';
import { DriverService } from '../../services/driver-service';
import { MessageService } from 'primeng/api';
import { CheckboxModule } from 'primeng/checkbox';

import { DialogModule } from 'primeng/dialog';
import { LoadingService } from '../../services/loading-service';

@Component({
  selector: 'app-register-driver',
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
    ToastModule,
    CheckboxModule,
    DialogModule,
  ],
  templateUrl: './register-driver.html',
  styleUrls: ['./register-driver.scss'],
})
export class RegisterDriver {
  constructor(
    private driverService: DriverService,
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

  seaterOptions: any[] = [
    { name: '4 Seater', value: '4' },
    { name: '5 Seater', value: '5' },
    { name: '7 Seater', value: '7' },
  ];

  driverForm = new FormGroup({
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
    vehicleNumber: new FormControl('', [
      Validators.required,
      Validators.pattern(/^[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{4}$/),
    ]),
    vehicleName: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
    ]),
    carSeater: new FormControl('', [Validators.required]),
    licenceNumber: new FormControl('', [
      Validators.required,
      Validators.minLength(13),
      Validators.maxLength(16),
      Validators.pattern(/^[A-Z]{2}[0-9]{2}[0-9]{4}[0-9A-Z]{5,8}$/i),
    ]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(9),
      Validators.pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\-])[A-Za-z\d!@#$%^&*()_+{}\[\]:;<>,.?~\\-]{8,}$/
      ),
    ]),
    reEnterPassword: new FormControl('', [Validators.required]),
    gender: new FormControl('', [Validators.required]),
    termsAndConditions: new FormControl(false, Validators.requiredTrue),
  });

  newDriver: Driver = {
    fullName: '',
    email: '',
    phone: '',
    vehicleName: '',
    vehicleNumber: '',
    carSeater: '',
    licenceNumber: '',
    password: '',
    isAvailable: false,
    rating: 0,
    gender: '',
    role: 'driver',
  };

  checkValidations() {
    if (
      this.driverForm.get('password')?.value !==
      this.driverForm.get('reEnterPassword')?.value
    ) {
      this.passwordErrMsg = '*Incorrect Password';
      return false;
    }
    if (this.driverForm.valid) {
      console.log('Form is valid! Submitting data:', this.newDriver);
      return true;
    }
    return false;
  }

  showTermsDialog() {
    this.termsDialogVisible = true;
  }

  termsDialogVisible: boolean = false;

  onSubmitdriverForm() {
    if (!this.checkValidations()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Failed',
        detail: 'Please check the form for errors.',
      });
      return;
    }

    this.loadingService.show();

    this.passwordErrMsg = '';
    this.newDriver = {
      fullName: this.driverForm.get('fullName')?.value as string,
      email: this.driverForm.get('email')?.value as string,
      phone: this.driverForm.get('phone')?.value as string,
      vehicleName: this.driverForm.get('vehicleName')?.value as string,
      vehicleNumber: this.driverForm.get('vehicleNumber')?.value as string,
      carSeater: this.driverForm.get('carSeater')?.value as string,
      licenceNumber: this.driverForm.get('licenceNumber')?.value as string,
      password: this.driverForm.get('password')?.value as string,
      gender: this.driverForm.get('gender')?.value as string,
      rating: 0,
      isAvailable: true,
      role: 'driver',
    };

    this.driverService.registerDriver(this.newDriver).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          setTimeout(() => {
            this.loadingService.hide();
            this.messageService.add({
              severity: 'success',
              summary: response.message,
              detail: 'You have been successfully registered as a driver!',
            });
          }, 1000);

          this.router.navigate(['/auth/login']);
          this.messageService.clear();
          this.driverForm.reset();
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
    this.driverForm.reset();
  }
}
