import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DriverPortal } from './driver-portal';

describe('DriverPortal', () => {
  let component: DriverPortal;
  let fixture: ComponentFixture<DriverPortal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DriverPortal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DriverPortal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
