import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingsPortal } from './bookings-portal';

describe('BookingsPortal', () => {
  let component: BookingsPortal;
  let fixture: ComponentFixture<BookingsPortal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingsPortal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingsPortal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
