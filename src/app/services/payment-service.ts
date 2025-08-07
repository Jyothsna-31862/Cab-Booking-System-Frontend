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

  private getPaymentIdByRideId(rideId: string): Observable<string> {
    return this.http.get<Payment[]>(`${this.paymentUrl}?rideId=${rideId}`).pipe(
      map((payments) => {
        if (payments.length > 0 && payments[0].id) {
          return payments[0].id;
        }
        throw new Error('Payment not found for this rideId.');
      }),
      catchError((error) => {
        console.error('Error fetching payment:', error);
        return throwError(() => new Error('Failed to find payment by rideId.'));
      })
    );
  }

  paymentDone(rideId: string): Observable<ResponseStatus> {
    return this.getPaymentIdByRideId(rideId).pipe(
      switchMap((internalId) => {
        return this.http
          .patch<any>(`${this.paymentUrl}/${internalId}`, { status: 'done' })
          .pipe(
            map(() => ({
              status: 'success',
              message: 'Payment status updated to done.',
            })),
            catchError((error) => {
              console.error('Error updating payment status:', error);
              return of({
                status: 'error',
                message: 'Failed to update payment status.',
              });
            })
          );
      }),
      catchError((error) => {
        return of({
          status: 'error',
          message: error.message || 'Payment not found for ride.',
        });
      })
    );
  }
}
