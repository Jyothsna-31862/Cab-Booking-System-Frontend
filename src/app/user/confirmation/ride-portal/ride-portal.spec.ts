import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RidePortal } from './ride-portal';

describe('RidePortal', () => {
  let component: RidePortal;
  let fixture: ComponentFixture<RidePortal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RidePortal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RidePortal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
