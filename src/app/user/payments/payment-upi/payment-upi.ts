import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-payment-upi',
  imports: [CommonModule],
  templateUrl: './payment-upi.html',
  styleUrl: './payment-upi.scss',
})
export class PaymentUpi {
  amount: number = 0;
  paymentMethod = 'upi';
}
