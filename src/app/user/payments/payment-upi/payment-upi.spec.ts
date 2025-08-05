import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentUpi } from './payment-upi';

describe('PaymentUpi', () => {
  let component: PaymentUpi;
  let fixture: ComponentFixture<PaymentUpi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentUpi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentUpi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
