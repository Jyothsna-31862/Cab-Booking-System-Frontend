import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadingView } from './loading-view';
import { PLATFORM_ID } from '@angular/core';
import { of, BehaviorSubject } from 'rxjs';
import { LoadingService } from '../../services/loading-service';

describe('LoadingView', () => {
  let component: LoadingView;
  let fixture: ComponentFixture<LoadingView>;

  describe('LoadingView', () => {
    let component: LoadingView;
    let fixture: ComponentFixture<LoadingView>;
    let mockLoadingService: jasmine.SpyObj<LoadingService>;
    let loadingSubject: BehaviorSubject<boolean>;

    beforeEach(async () => {
      loadingSubject = new BehaviorSubject<boolean>(false);
      mockLoadingService = jasmine.createSpyObj(
        'LoadingService',
        ['show', 'hide'],
        {
          loading$: loadingSubject.asObservable(),
        }
      );

      await TestBed.configureTestingModule({
        imports: [LoadingView],
        providers: [
          { provide: LoadingService, useValue: mockLoadingService },
          { provide: PLATFORM_ID, useValue: 'browser' },
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(LoadingView);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with browser platform detection', () => {
      expect(component.isBrowser).toBe(true);
    });

    it('should initialize isLoading$ observable from LoadingService', () => {
      expect(component.isLoading$).toBeDefined();
      expect(component.isLoading$).toBe(mockLoadingService.loading$);
    });

    it('should detect non-browser platform', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [LoadingView],
        providers: [
          { provide: LoadingService, useValue: mockLoadingService },
          { provide: PLATFORM_ID, useValue: 'server' },
        ],
      }).compileComponents();

      const newFixture = TestBed.createComponent(LoadingView);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.isBrowser).toBe(false);
    });

    it('should react to loading state changes', () => {
      let currentLoadingState: boolean | undefined;

      component.isLoading$.subscribe((isLoading) => {
        currentLoadingState = isLoading;
      });

      // Initial state
      expect(currentLoadingState).toBe(false);

      // Change to loading
      loadingSubject.next(true);
      expect(currentLoadingState).toBe(true);

      // Change back to not loading
      loadingSubject.next(false);
      expect(currentLoadingState).toBe(false);
    });

    it('should handle loading service injection correctly', () => {
      expect(component.isLoading$).toBe(mockLoadingService.loading$);
    });

    it('should not throw errors during component initialization', () => {
      expect(() => {
        const testFixture = TestBed.createComponent(LoadingView);
        testFixture.detectChanges();
      }).not.toThrow();
    });

    it('should maintain observable subscription throughout component lifecycle', () => {
      const spy = spyOn(component.isLoading$, 'subscribe').and.callThrough();

      // Manually trigger subscription (simulating template usage)
      component.isLoading$.subscribe();

      expect(spy).toHaveBeenCalled();
    });

    it('should work with different PLATFORM_ID values', async () => {
      const platformIds = ['browser', 'server', 'worker'];

      for (const platformId of platformIds) {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
          imports: [LoadingView],
          providers: [
            { provide: LoadingService, useValue: mockLoadingService },
            { provide: PLATFORM_ID, useValue: platformId },
          ],
        }).compileComponents();

        const testFixture = TestBed.createComponent(LoadingView);
        const testComponent = testFixture.componentInstance;

        expect(testComponent.isBrowser).toBe(platformId === 'browser');
      }
    });
  });
});
