import { CommonModule, CurrencyPipe } from '@angular/common';
import {
  Component,
  ElementRef,
  ChangeDetectorRef,
  ViewChild,
  NgZone,
} from '@angular/core';
import { Payment } from './../../../models/payment';
import { PaymentService } from '../../../services/payment-service';
import { MessageService } from 'primeng/api';
import { SkeletonModule } from 'primeng/skeleton';
import { ActivatedRoute } from '@angular/router';

declare const domtoimage: any;

@Component({
  selector: 'app-success-card',
  imports: [CommonModule, CurrencyPipe, SkeletonModule],
  templateUrl: './success-card.html',
  styleUrl: './success-card.scss',
})
export class SuccessCard {
  @ViewChild('receiptCard') receiptCardElement!: ElementRef;

  payment: Payment = {
    paymentId: '',
    userId: '',
    amount: 0,
    method: 'card',
    status: 'PENDING',
    rideId: '',
  };
  isLoading = false;
  error: string | null = null;
  rideId: string = '';

  constructor(
    private paymentService: PaymentService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef,
    private activatedRoute: ActivatedRoute,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.isLoading = true;

    this.activatedRoute.queryParams.subscribe((params) => {
      const paymentId = params['paymentId'];

      if (paymentId) {
        this.paymentService.getPaymentById(paymentId).subscribe({
          next: (data) => {
            this.ngZone.run(() => {
              this.payment = data;
              this.isLoading = false;
              this.cdr.detectChanges();
            });
          },
          error: (err) => {
            this.ngZone.run(() => {
              this.error = 'Failed to load payment details';
              this.isLoading = false;
              this.cdr.detectChanges();
            });
          },
        });
      } else {
        this.ngZone.run(() => {
          this.error = 'No payment ID found in query params';
          this.isLoading = false;
        });
      }
    });
  }

  downloadReceiptAsImage(): void {
    this.paymentService
      .downloadPaymentReceipt(this.payment.paymentId)
      .subscribe((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'payment-receipt.pdf';
        a.click();
        window.URL.revokeObjectURL(url);
      });

    // if (this.receiptCardElement && this.payment) {
    //   // Check if domtoimage is available
    //   if (typeof domtoimage === 'undefined') {
    //     console.error(
    //       'dom-to-image library is not loaded. Please include it in your index.html'
    //     );
    //     this.messageService.add({
    //       severity: 'error',
    //       summary: 'Download Failed',
    //       detail:
    //         'Receipt download feature requires dom-to-image library. Please contact administrator.',
    //     });
    //     return;
    //   }

    //   domtoimage
    //     .toPng(this.receiptCardElement.nativeElement)
    //     .then((dataUrl: string) => {
    //       const link = document.createElement('a');
    //       link.download = `receipt_${this.payment?.paymentId || 'payment'}.png`;
    //       link.href = dataUrl;
    //       link.click();
    //     })
    //     .catch((error: any) => {
    //       console.error('Error generating receipt image:', error);
    //       this.messageService.add({
    //         severity: 'error',
    //         summary: 'Download Failed',
    //         detail: 'Could not generate receipt image. Please try again later.',
    //       });
    //     });
    // } else {
    //   console.warn(
    //     'Could not find the receipt card element or payment data to download.'
    //   );
    // }
  }
}
