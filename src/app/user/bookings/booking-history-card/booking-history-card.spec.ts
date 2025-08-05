import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingHistoryCard } from './booking-history-card';

describe('BookingHistoryCard', () => {
  let component: BookingHistoryCard;
  let fixture: ComponentFixture<BookingHistoryCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingHistoryCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingHistoryCard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
