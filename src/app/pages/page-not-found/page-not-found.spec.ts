import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PageNotFound } from './page-not-found';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('PageNotFound', () => {
  describe('PageNotFound', () => {
    let component: PageNotFound;
    let fixture: ComponentFixture<PageNotFound>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [PageNotFound, RouterTestingModule, NoopAnimationsModule],
      }).compileComponents();

      fixture = TestBed.createComponent(PageNotFound);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with default button state', () => {
      expect(component.buttonState).toBe('default');
    });

    it('should change button state to hover on mouse enter', () => {
      component.onMouseEnter();
      expect(component.buttonState).toBe('hover');
    });

    it('should change button state back to default on mouse leave', () => {
      component.buttonState = 'hover';
      component.onMouseLeave();
      expect(component.buttonState).toBe('default');
    });

    it('should toggle button states correctly', () => {
      // Start with default
      expect(component.buttonState).toBe('default');

      // Mouse enter
      component.onMouseEnter();
      expect(component.buttonState).toBe('hover');

      // Mouse leave
      component.onMouseLeave();
      expect(component.buttonState).toBe('default');
    });

    it('should render 404 error message', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const errorElement = compiled.querySelector(
        'h1, .error-code, [data-testid="error-code"]'
      );
      expect(errorElement?.textContent).toContain('404');
    });

    it('should render page not found message', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const messageElement = compiled.querySelector('h1, .error-message, p');
      expect(messageElement?.textContent).toMatch(
        /page not found|not found|oops/i
      );
    });

    it('should render home button', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const buttonElement = compiled.querySelector('button, a.btn, .button');
      expect(buttonElement).toBeTruthy();
      expect(buttonElement?.textContent).toMatch(/home|back|return/i);
    });

    it('should apply animations on component initialization', () => {
      expect(component).toBeTruthy();
      expect(() => fixture.detectChanges()).not.toThrow();
    });

    it('should handle multiple mouse enter and leave events', () => {
      // Multiple mouse enter events
      component.onMouseEnter();
      component.onMouseEnter();
      expect(component.buttonState).toBe('hover');

      // Multiple mouse leave events
      component.onMouseLeave();
      component.onMouseLeave();
      expect(component.buttonState).toBe('default');
    });

    it('should maintain button state consistency', () => {
      const initialState = component.buttonState;
      expect(initialState).toBe('default');

      // Change state and verify
      component.onMouseEnter();
      expect(component.buttonState).not.toBe(initialState);

      // Reset state and verify
      component.onMouseLeave();
      expect(component.buttonState).toBe(initialState);
    });
  });
});
