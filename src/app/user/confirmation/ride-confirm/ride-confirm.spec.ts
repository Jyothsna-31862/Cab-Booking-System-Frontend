import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RideConfirm } from './ride-confirm';

describe('RideConfirm', () => {
  let component: RideConfirm;
  let fixture: ComponentFixture<RideConfirm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RideConfirm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RideConfirm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
