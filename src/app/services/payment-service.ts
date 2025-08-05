import { Injectable } from '@angular/core';
import { Payment } from '../models/payment';
import { PaymentResponse } from '../models/payment-response';
import { catchError, delay, map, switchMap } from 'rxjs/operators';
import { Observable, of, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { UserService } from './user-service';
import { RideService } from './ride-service';
import { ResponseStatus } from '../models/response-status';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private paymentUrl = 'http://localhost:3000/payments';

  constructor(
    private http: HttpClient,
    private userService: UserService,
    private rideService: RideService
  ) {}

  // processPayment(paymentDetails: Transaction): Observable<PaymentResponse> {
  //   return of(true).pipe(
  //     delay(1500),
  //     map((): PaymentResponse => {
  //       const transactionId = `TXN${Date.now()}${Math.floor(
  //         Math.random() * 1000
  //       )}`;
  //       const isPaymentGatewaySuccess = Math.random() > 0.1;
  //       if (isPaymentGatewaySuccess) {
  //         const transactionId = `TXN${Date.now()}${Math.floor(
  //           Math.random() * 1000
  //         )}`;
  //         return {
  //           status: 'success',
  //           transactionId: transactionId,
  //           message: 'Payment processed successfully by gateway!',
  //         };
  //       } else {
  //         throw new Error(
  //           'Payment gateway failed: Insufficient funds or invalid details.'
  //         );
  //       }
  //     }),
  //     switchMap((gatewayResponse: PaymentResponse) => {
  //       if (
  //         gatewayResponse.status === 'success' &&
  //         gatewayResponse.transactionId
  //       ) {
  //         const transactionToSave = {
  //           transactionId: gatewayResponse.transactionId,
  //           paymentDetails: {
  //             ...paymentDetails,
  //             cardNumber: '************' + paymentDetails.cardNumber.slice(-4),
  //           },
  //           timestamp: new Date().toISOString(),
  //         };

  //         return this.http
  //           .post<any>(this.paymentUrl, transactionToSave)
  //           .pipe(
  //             map((jsonServerResponse) => {
  //               return {
  //                 ...gatewayResponse,
  //                 message: gatewayResponse.message + ' And saved to backend.',
  //                 savedTransaction: jsonServerResponse,
  //               } as PaymentResponse;
  //             }),
  //             catchError((httpError) => {
  //               console.error('Error saving to JSON Server:', httpError);
  //               // Even if JSON Server fails, we can still show success with the transaction data
  //               return of({
  //                 ...gatewayResponse,
  //                 message: gatewayResponse.message + ' (Backend save failed)',
  //                 savedTransaction: {
  //                   id: 'temp-' + Date.now(),
  //                   ...transactionToSave,
  //                 },
  //               } as PaymentResponse);
  //             })
  //           );
  //       } else {
  //         return of(gatewayResponse);
  //       }
  //     }),
  //     catchError((error) => {
  //       console.error('Overall payment process error:', error);
  //       return of({
  //         status: 'failure',
  //         transactionId: null,
  //         message:
  //           error.message ||
  //           'An unexpected error occurred during payment processing.',
  //       } as PaymentResponse);
  //     })
  //   );
  // }

  processPayment(paymentDetails: any): Observable<PaymentResponse> {
    const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
    return of(true).pipe(
      delay(1500),
      map((): PaymentResponse => {
        return {
          status: 'success',
          transactionId: transactionId,
          message: 'Payment processed locally without gateway.',
        };
      }),
      switchMap((response: PaymentResponse) => {
        const transactionToSave: Payment = {
          paymentId: transactionId,
          userId: this.userService.getUserId(),
          amount: paymentDetails.amount,
          status: 'pending',
          method: paymentDetails.method,
          rideId: this.rideService.getRideId(),
        };

        return this.http
          .post<ResponseStatus>(this.paymentUrl, transactionToSave)
          .pipe(
            map((jsonServerResponse) => {
              return {
                ...response,
                message: response.message,
                savedTransaction: jsonServerResponse,
              } as PaymentResponse;
            }),
            catchError((httpError) => {
              console.error('Error saving to JSON Server:', httpError);
              return of({
                ...response,
                message: 'Backend save failed',
                savedTransaction: {
                  id: 'temp-' + Date.now(),
                  ...transactionToSave,
                },
              } as PaymentResponse);
            })
          );
      }),
      catchError((error) => {
        console.error('Overall payment process error:', error);
        return of({
          status: 'failure',
          transactionId: null,
          message:
            error.message ||
            'An unexpected error occurred during payment processing.',
        } as PaymentResponse);
      })
    );
  }

  getPaymentById(id: string): Observable<Payment> {
    console.log('Fetching payment with ID:', id);
    return this.http.get<Payment[]>(this.paymentUrl).pipe(
      map((payments) => payments.find((payment) => payment.paymentId === id)),
      switchMap((payment) => {
        if (payment) {
          return of(payment);
        } else {
          return throwError(() => new Error('Payment not found'));
        }
      }),
      catchError((error) => {
        console.error('Error fetching payment:', error);
        return throwError(() => error);
      })
    );
  }
}
