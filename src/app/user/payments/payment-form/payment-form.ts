import { routes } from './../../../../../../map-app/src/app/app.routes';
import { RideService } from './../../../services/ride-service';
import { ToastModule } from 'primeng/toast';
import { SimpleChanges, Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonModule } from 'primeng/skeleton';
import { SuccessCard } from '../success-card/success-card';
import { PaymentService } from '../../../services/payment-service';
import { ActivatedRoute, Router } from '@angular/router';

import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MessageService } from 'primeng/api';

function expiryDateValidator(
  control: AbstractControl
): ValidationErrors | null {
  const value = control.value;

  if (!value) {
    return null;
  }

  const parts = value.split('/');
  if (parts.length !== 2) {
    return { invalidExpiryFormat: true };
  }

  const month = parseInt(parts[0], 10);
  const year = parseInt(parts[1], 10);

  // Validate month (1-12)
  if (isNaN(month) || month < 1 || month > 12) {
    return { invalidMonth: true };
  }

  const currentYear = new Date().getFullYear() % 100; // Get last two digits of current year
  const currentMonth = new Date().getMonth() + 1; // getMonth() is 0-indexed

  // Validate year and month against current date
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { expiredDate: true };
  }

  return null; // Validation passed
}

@Component({
  selector: 'app-payment-form',
  imports: [CommonModule, ReactiveFormsModule, ToastModule, SkeletonModule],
  templateUrl: './payment-form.html',
  styleUrl: './payment-form.scss',
})
export class PaymentForm {
  paymentForm!: FormGroup;
  message: string = '';
  isLoading: boolean = false;
  isSuccess: boolean | null = null;
  successfulTransactionData: any = null;
  allTransactions: any[] = [];

  amount: number = 0;

  constructor(
    private paymentService: PaymentService,
    private fb: FormBuilder,
    private messageService: MessageService,
    private rideService: RideService,
    private activeRoute: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.activeRoute.queryParams.subscribe((params) => {
      if (params['rideId']) {
        this.rideService.getRideByRideId(params['rideId']).subscribe((ride) => {
          this.amount = ride.fare || 0;
          this.cdr.detectChanges();
          this.paymentForm.get('amount')?.setValue(this.amount);
        });
      }
    });
    this.initializeForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['amount'] && this.paymentForm) {
      this.paymentForm.get('amount')?.setValue(this.amount);
    }
  }

  private initializeForm(): void {
    this.paymentForm = this.fb.group({
      cardNumber: [
        '',
        [Validators.required, Validators.pattern('^[0-9]{16}$')],
      ],
      expiryDate: [
        '',
        [
          Validators.required,
          Validators.pattern('^(0[1-9]|1[0-2])\\/([0-9]{2})$'),
          expiryDateValidator,
        ],
      ],
      cvv: ['', [Validators.required, Validators.pattern('^[0-9]{3,4}$')]],
      amount: [this.amount, [Validators.required, Validators.min(0.01)]],
      currency: ['INR', Validators.required],
    });
  }

  onSubmit(): void {
    if (this.paymentForm.invalid) {
      this.message = 'Please fill in all required fields correctly.';
      this.isSuccess = false;
      this.paymentForm.markAllAsTouched();
      return;
    }

    this.message = '';
    this.isSuccess = null;
    this.isLoading = true;
    this.successfulTransactionData = null;

    const paymentDetailsToSend = {
      ...this.paymentForm.value,
      method: 'card',
    };

    this.paymentService.processPayment(paymentDetailsToSend).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.isSuccess = response.status === 'success';
        this.messageService.add({
          severity: this.isSuccess ? 'success' : 'error',
          summary: this.isSuccess ? 'Payment Successful' : 'Payment Failed',
          detail: response.message,
        });

        if (this.isSuccess) {
          setTimeout(() => {
            this.router.navigate(['/user/payments/receipt'], {
              queryParams: { paymentId: response.transactionId },
            });
          }, 1000);
        } else {
          console.warn('Payment failed:', response);
        }
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Payment Error',
          detail:
            error.message || 'An error occurred while processing payment.',
        });
        this.isSuccess = false;
        this.successfulTransactionData = null;
        console.error('Payment error:', error);
      },
      complete: () => {
        this.isLoading = false;
        console.log('Payment process completed.');
      },
    });
  }
}
