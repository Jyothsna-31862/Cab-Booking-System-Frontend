import { TestBed } from '@angular/core/testing';
import { PaymentService } from './payment-service';
import { UserService } from './user-service';
import { RideService } from './ride-service';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { Payment } from '../models/payment';
import { PaymentResponse } from '../models/payment-response';
import { ResponseStatus } from '../models/response-status';
import { of } from 'rxjs';

describe('PaymentService', () => {
  let service: PaymentService;
  let httpMock: HttpTestingController;
  let userServiceSpy: jasmine.SpyObj<UserService>;
  let rideServiceSpy: jasmine.SpyObj<RideService>;

  const mockPayment: Payment = {
    paymentId: 'TXN175450745625159',
    userId: 'user-eo7y4ivaz',
    rideId: 'ride-1qi90oqso',
    amount: 215,
    status: 'done',
    method: 'card',
    id: '366b',
  };

  beforeEach(() => {
    userServiceSpy = jasmine.createSpyObj('UserService', ['getUserId']);
    rideServiceSpy = jasmine.createSpyObj('RideService', ['getRideId']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        PaymentService,
        { provide: UserService, useValue: userServiceSpy },
        { provide: RideService, useValue: rideServiceSpy },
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

  it('should process payment and save transaction', (done) => {
    const paymentDetails = { amount: 215, method: 'card' };
    userServiceSpy.getUserId.and.returnValue(mockPayment.userId);
    rideServiceSpy.getRideId.and.returnValue(mockPayment.rideId);

    service
      .processPayment(paymentDetails)
      .subscribe((response: PaymentResponse) => {
        expect(response.status).toBe('success');
        expect(response.transactionId).toContain('TXN');
        expect(response.savedTransaction).toEqual({
          id: mockPayment.id,
          status: 'pending',
        });
        done();
      });

    setTimeout(() => {
      const req = httpMock.expectOne('http://localhost:3000/payments');
      expect(req.request.method).toBe('POST');
      req.flush({ id: mockPayment.id, status: 'pending' });
    }, 1600);
  });

  it('should return payment by ID', (done) => {
    service.getPaymentById(mockPayment.paymentId).subscribe((payment) => {
      expect(payment).toEqual(mockPayment);
      done();
    });

    const req = httpMock.expectOne('http://localhost:3000/payments');
    expect(req.request.method).toBe('GET');
    req.flush([mockPayment]);
  });

  it('should throw error if payment not found', (done) => {
    service.getPaymentById('invalid-id').subscribe({
      error: (err) => {
        expect(err.message).toBe('Payment not found');
        done();
      },
    });

    const req = httpMock.expectOne('http://localhost:3000/payments');
    req.flush([]);
  });

  it('should update payment status to done', (done) => {
    service['getPaymentIdByRideId'] = jasmine
      .createSpy()
      .and.returnValue(of(mockPayment.id));

    service
      .paymentDone(mockPayment.rideId)
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('success');
        expect(response.message).toBe('Payment status updated to done.');
        done();
      });

    const req = httpMock.expectOne(
      `http://localhost:3000/payments/${mockPayment.id}`
    );
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'done' });
    req.flush({});
  });

  it('should handle error when updating payment status fails', (done) => {
    service['getPaymentIdByRideId'] = jasmine
      .createSpy()
      .and.returnValue(of(mockPayment.id));

    service
      .paymentDone(mockPayment.rideId)
      .subscribe((response: ResponseStatus) => {
        expect(response.status).toBe('error');
        expect(response.message).toBe('Failed to update payment status.');
        done();
      });

    const req = httpMock.expectOne(
      `http://localhost:3000/payments/${mockPayment.id}`
    );
    req.flush('Error', { status: 500, statusText: 'Server Error' });
  });
});
