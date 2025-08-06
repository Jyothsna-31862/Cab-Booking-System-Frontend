import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadingView } from './loading-view';

describe('LoadingView', () => {
  let component: LoadingView;
  let fixture: ComponentFixture<LoadingView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoadingView);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
