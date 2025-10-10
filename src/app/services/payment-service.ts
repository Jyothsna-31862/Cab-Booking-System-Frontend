import { Injectable } from '@angular/core';
import { Payment } from '../models/payment';
import { PaymentResponse } from '../models/payment-response';
import { catchError, delay, map, switchMap, tap } from 'rxjs/operators';
import { Observable, of, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ResponseStatus } from '../models/response-status';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private paymentUrl = 'http://localhost:8088/api/payments';

  constructor(private http: HttpClient) {}

  // processPayment(paymentDetails: Payment): Observable<PaymentResponse> {
  //   console.log(paymentDetails);
  //   return this.http.post<any>(this.paymentUrl, paymentDetails).pipe(
  //     tap((response) => console.log(response, 'payment response')),
  //     map((response) => {
  //       return {
  //         status: response?.status ?? 'unknown',
  //         message: response?.message ?? 'No message provided',
  //         transactionId: response?.data?.paymentId ?? 'gddkdk',
  //       } as PaymentResponse;
  //     })
  //   );
  // }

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

  // paymentDone(rideId: string): Observable<ResponseStatus> {
  //   return this.http
  //     .patch<any>(`${this.paymentUrl}/${rideId}/status`, { status: 'done' })
  //     .pipe(
  //       tap((response) => console.log(response, 'payment status updated')),
  //       map((response) => ({
  //         status: response.status,
  //         message: response.message,
  //       })),
  //       catchError((error) => {
  //         console.error('Error updating payment status:', error);
  //         return of({
  //           status: 'error',
  //           message: 'Failed to update payment status.',
  //         });
  //       })
  //     );
  // }

  processPayment(paymentDetails: Payment): Observable<PaymentResponse> {
    return this.http.post<any>(this.paymentUrl, paymentDetails).pipe(
      map((response) => ({
        status: response?.status ?? 'success',
        message: response?.message ?? 'Payment processed.',
        transactionId: response?.data?.paymentId ?? response?.paymentId ?? '',
      })),
      catchError((error) =>
        of({
          status: 'error',
          message: error?.error?.message ?? 'Payment failed.',
          transactionId: '',
        })
      )
    );
  }

  paymentDone(rideId: string): Observable<ResponseStatus> {
    return this.http
      .patch<any>(`${this.paymentUrl}/${rideId}/status`, { status: 'done' })
      .pipe(
        map((response) => ({
          status: response?.status ?? 'success',
          message: response?.message ?? 'Payment status updated to done.',
        })),
        catchError((error) =>
          of({
            status: 'error',
            message:
              error?.error?.message ?? 'Failed to update payment status.',
          })
        )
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
