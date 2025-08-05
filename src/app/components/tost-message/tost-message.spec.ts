import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TostMessage } from './tost-message';

describe('TostMessage', () => {
  let component: TostMessage;
  let fixture: ComponentFixture<TostMessage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TostMessage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TostMessage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
