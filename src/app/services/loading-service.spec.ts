import { TestBed } from '@angular/core/testing';
import { LoadingService } from './loading-service';

describe('LoadingService', () => {
  let service: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoadingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with loading state as false', () => {
    let currentLoadingState: boolean | undefined;
    
    service.loading$.subscribe(state => {
      currentLoadingState = state;
    });

    expect(currentLoadingState).toBe(false);
  });

  it('should set loading state to true when show() is called', () => {
    let currentLoadingState: boolean | undefined;
    
    service.loading$.subscribe(state => {
      currentLoadingState = state;
    });

    service.show();

    expect(currentLoadingState).toBe(true);
  });

  it('should set loading state to false when hide() is called', () => {
    let currentLoadingState: boolean | undefined;
    
    service.loading$.subscribe(state => {
      currentLoadingState = state;
    });

    // First show loading
    service.show();
    expect(currentLoadingState).toBe(true);

    // Then hide loading
    service.hide();
    expect(currentLoadingState).toBe(false);
  });

  it('should emit multiple values when show/hide are called multiple times', () => {
    const emittedValues: boolean[] = [];
    
    service.loading$.subscribe(state => {
      emittedValues.push(state);
    });

    service.show();
    service.hide();
    service.show();
    service.hide();

    expect(emittedValues).toEqual([false, true, false, true, false]);
  });

  it('should emit same value multiple times if show() is called repeatedly', () => {
    const emittedValues: boolean[] = [];
    
    service.loading$.subscribe(state => {
      emittedValues.push(state);
    });

    service.show();
    service.show();
    service.show();

    expect(emittedValues).toEqual([false, true, true, true]);
  });

  it('should emit same value multiple times if hide() is called repeatedly', () => {
    const emittedValues: boolean[] = [];
    
    service.loading$.subscribe(state => {
      emittedValues.push(state);
    });

    // Start with show to change from initial false
    service.show();
    service.hide();
    service.hide();
    service.hide();

    expect(emittedValues).toEqual([false, true, false, false, false]);
  });

  it('should allow multiple subscribers to receive updates', () => {
    let subscriber1State: boolean | undefined;
    let subscriber2State: boolean | undefined;

    service.loading$.subscribe(state => {
      subscriber1State = state;
    });

    service.loading$.subscribe(state => {
      subscriber2State = state;
    });

    service.show();

    expect(subscriber1State).toBe(true);
    expect(subscriber2State).toBe(true);

    service.hide();

    expect(subscriber1State).toBe(false);
    expect(subscriber2State).toBe(false);
  });

  it('should provide current value to new subscribers', () => {
    // Set loading to true
    service.show();

    // Subscribe after the state change
    let newSubscriberState: boolean | undefined;
    service.loading$.subscribe(state => {
      newSubscriberState = state;
    });

    expect(newSubscriberState).toBe(true);
  });

  it('should maintain loading state across service instances', () => {
    // This tests the singleton behavior due to providedIn: 'root'
    const anotherServiceInstance = TestBed.inject(LoadingService);
    
    let originalState: boolean | undefined;
    let anotherState: boolean | undefined;

    service.loading$.subscribe(state => {
      originalState = state;
    });

    anotherServiceInstance.loading$.subscribe(state => {
      anotherState = state;
    });

    service.show();

    expect(originalState).toBe(true);
    expect(anotherState).toBe(true);
    expect(service).toBe(anotherServiceInstance);
  });

  it('should handle rapid show/hide cycles', () => {
    const emittedValues: boolean[] = [];
    
    service.loading$.subscribe(state => {
      emittedValues.push(state);
    });

    // Rapid cycles
    for (let i = 0; i < 5; i++) {
      service.show();
      service.hide();
    }

    expect(emittedValues.length).toBe(11); // Initial false + 5 show + 5 hide
    expect(emittedValues[0]).toBe(false); // Initial state
    expect(emittedValues[emittedValues.length - 1]).toBe(false); // Final state
  });
});
