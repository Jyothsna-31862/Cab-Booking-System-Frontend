import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DriveConfirm } from './drive-confirm';

describe('DriveConfirm', () => {
  let component: DriveConfirm;
  let fixture: ComponentFixture<DriveConfirm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DriveConfirm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DriveConfirm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
