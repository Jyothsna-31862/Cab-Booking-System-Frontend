import { TestBed } from '@angular/core/testing';
import { PaymentService } from './payment-service';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { Payment } from '../models/payment';
import { PaymentResponse } from '../models/payment-response';
import { ResponseStatus } from '../models/response-status';

describe('PaymentService', () => {
  let service: PaymentService;
  let httpMock: HttpTestingController;

  const mockPayment: Payment = {
    paymentId: 'TXN175450745625159',
    userId: 'user-eo7y4ivaz',
    rideId: 'ride-1qi90oqso',
    amount: 215,
    status: 'pending',
    method: 'card',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        PaymentService,
      ],
    });

    service = TestBed.inject(PaymentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should process payment successfully', (done) => {
    service
      .processPayment(mockPayment)
      .subscribe((response: PaymentResponse) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Payment processed');
        expect(response.transactionId).toBeDefined();
        done();
      });

    const req = httpMock.expectOne('http://localhost:8088/api/payments');
    expect(req.request.method).toBe('POST');
    req.flush({
      status: 'success',
      message: 'Payment processed successfully',
      data: { paymentId: 'TXN175450745625159' },
    });
  });

  it('should handle payment failure', (done) => {
    service
      .processPayment(mockPayment)
      .subscribe((response: PaymentResponse) => {
        expect(response.status).toBe('error');
        expect(response.message).toContain('Payment failed');
        expect(response.transactionId).toBe('');
        done();
      });

    const req = httpMock.expectOne('http://localhost:8088/api/payments');
    req.flush(
      { message: 'Insufficient funds' },
      { status: 400, statusText: 'Bad Request' }
    );
  });

  it('should update payment status to done', (done) => {
    service
      .paymentDone('ride-1qi90oqso')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('success');
        expect(response.message).toContain('Payment status updated to done');
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/payments/ride-1qi90oqso/status'
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'done' });
    req.flush({
      status: 'success',
      message: 'Payment status updated to done',
    });
  });

  it('should handle payment status update failure', (done) => {
    service
      .paymentDone('ride-1qi90oqso')
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('error');
        expect(response.message).toContain('Failed to update payment status');
        done();
      });

    const req = httpMock.expectOne(
      'http://localhost:8088/api/payments/ride-1qi90oqso/status'
    );
    req.flush(
      { message: 'Payment not found' },
      { status: 404, statusText: 'Not Found' }
    );
  });
});
