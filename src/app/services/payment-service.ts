import { Injectable } from '@angular/core';
import { Payment } from '../models/payment';
import { PaymentResponse } from '../models/payment-response';
import { catchError, delay, map, switchMap, tap } from 'rxjs/operators';
import { Observable, of, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { UserService } from './user-service';
import { RideService } from './ride-service';
import { ResponseStatus } from '../models/response-status';
import { response } from 'express';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private paymentUrl = 'http://localhost:8084/api/payments';

  constructor(
    private http: HttpClient,
    private userService: UserService,
    private rideService: RideService
  ) {}

  processPayment(paymentDetails: Payment): Observable<PaymentResponse> {
    console.log(paymentDetails);
    return this.http.post<any>(this.paymentUrl, paymentDetails).pipe(
      tap((response) => console.log(response, 'payment response')),
      map((response) => {
        return {
          status: response?.status ?? 'unknown',
          message: response?.message ?? 'No message provided',
          transactionId: response?.data?.paymentId ?? 'gddkdk',
        } as PaymentResponse;
      })
    );
  }

  getPaymentById(id: string): Observable<Payment> {
    console.log('Fetching payment with ID:', id);

    return this.http.get<any>(`${this.paymentUrl}/${id}`).pipe(
      tap((response) => console.log('response: ', response)),
      map((response) => {
        if (response?.data) {
          return response.data as Payment;
        } else {
          throw new Error('Payment data not found in response');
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
        if (payments.length) {
          return 'iudiffo';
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

  downloadPaymentReceipt(paymentId: string): Observable<Blob> {
    const url = `${this.paymentUrl}/receipt/${paymentId}`;
    return this.http.get(url, { responseType: 'blob' }).pipe(
      tap((response) => console.log('PDF receipt downloaded')),
      catchError((error) => {
        console.error('Error downloading receipt:', error);
        return throwError(() => error);
      })
    );
  }
}
