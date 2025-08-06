import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Ridereq } from './ridereq';

describe('Ridereq', () => {
  let component: Ridereq;
  let fixture: ComponentFixture<Ridereq>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ridereq]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Ridereq);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
