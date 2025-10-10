import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthPortal } from './auth-portal';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { of, Subject } from 'rxjs';

describe('AuthPortal', () => {
  let component: AuthPortal;
  let fixture: ComponentFixture<AuthPortal>;
  let mockRouter: any;
  let mockAuthService: any;
  let eventsSubject: Subject<any>;

  beforeEach(async () => {
    eventsSubject = new Subject();
    mockRouter = {
      url: '/auth/register-user',
      events: eventsSubject.asObservable(),
      navigate: jasmine.createSpy('navigate')
    };
    mockAuthService = {
      setRole: jasmine.createSpy('setRole'),
      setLoginPage: jasmine.createSpy('setLoginPage'),
      isLoginPage$: of(false)
    };
    await TestBed.configureTestingModule({
      imports: [AuthPortal],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: AuthService, useValue: mockAuthService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(AuthPortal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set value and isLogin on ngOnInit for register-user', () => {
    component.ngOnInit();
    expect(component.value).toBe('user');
    expect(component.isLogin).toBe(false);
    expect(mockAuthService.setRole).toHaveBeenCalledWith('user');
    expect(mockAuthService.setLoginPage).toHaveBeenCalledWith(false);
  });

  it('should set value and isLogin on ngOnInit for register-driver', () => {
    mockRouter.url = '/auth/register-driver';
    component.ngOnInit();
    expect(component.value).toBe('driver');
    expect(component.isLogin).toBe(false);
    expect(mockAuthService.setRole).toHaveBeenCalledWith('driver');
    expect(mockAuthService.setLoginPage).toHaveBeenCalledWith(false);
  });

  it('should set value and isLogin on ngOnInit for login', () => {
    mockRouter.url = '/auth/login';
    component.ngOnInit();
    expect(component.value).toBe('user');
    expect(component.isLogin).toBe(true);
    expect(mockAuthService.setRole).toHaveBeenCalledWith('user');
    expect(mockAuthService.setLoginPage).toHaveBeenCalledWith(true);
  });

  it('should update value and isLogin on router event', () => {
    mockRouter.url = '/auth/register-driver';
    component.ngOnInit();
    mockRouter.url = '/auth/login';
    eventsSubject.next({ constructor: { name: 'NavigationEnd' } });
    expect(component.value).toBe('user');
    expect(component.isLogin).toBe(true);
  });

  it('should call setRole and setLoginPage on onSelectionChange', () => {
    const event = { value: 'driver' };
    component.onSelectionChange(event);
    expect(component.value).toBe('driver');
    expect(mockAuthService.setRole).toHaveBeenCalledWith('driver');
    expect(mockAuthService.setLoginPage).toHaveBeenCalledWith(false);
    expect(component.isLogin).toBe(false);
  });

  it('should call setLoginPage on onChildPageTypeChanged', () => {
    component.onChildPageTypeChanged(true);
    expect(mockAuthService.setLoginPage).toHaveBeenCalledWith(true);
  });
});
