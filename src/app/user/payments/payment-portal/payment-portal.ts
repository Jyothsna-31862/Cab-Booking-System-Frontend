import { Component, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-payment-portal',
  imports: [CommonModule, RouterOutlet],
  templateUrl: './payment-portal.html',
  styleUrl: './payment-portal.scss',
})
export class PaymentPortal {
  paymentMethod = 'Credit Card/Debit Card';
  amount: number = 0;

  constructor(private activatedRoute: ActivatedRoute) {}
}
