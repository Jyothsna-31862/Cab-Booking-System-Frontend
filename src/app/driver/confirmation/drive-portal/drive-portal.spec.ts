import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrivePortal } from './drive-portal';

describe('DrivePortal', () => {
  let component: DrivePortal;
  let fixture: ComponentFixture<DrivePortal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrivePortal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DrivePortal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
