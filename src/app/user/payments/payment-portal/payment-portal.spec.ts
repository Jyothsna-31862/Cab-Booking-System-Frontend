import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentPortal } from './payment-portal';

describe('PaymentPortal', () => {
  let component: PaymentPortal;
  let fixture: ComponentFixture<PaymentPortal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentPortal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentPortal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
