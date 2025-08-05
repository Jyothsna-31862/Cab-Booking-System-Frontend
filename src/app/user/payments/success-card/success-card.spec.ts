import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuccessCard } from './success-card';

describe('SuccessCard', () => {
  let component: SuccessCard;
  let fixture: ComponentFixture<SuccessCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuccessCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuccessCard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
